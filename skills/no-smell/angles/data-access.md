# Angle: data access and concurrency

Your question: **what does this cost at runtime, what does it hold while it waits, and what happens when it runs twice?** You follow each request or job the change touches from its entry point down to the database and the network, and measure what it locks, how long, how many round trips it makes, and what a retry does.

## Tools

Run the ones the repo has: a migration linter (`squawk`, `strong_migrations`, `atlas migrate lint`), and the ORM's schema files as the source of truth for indexes and constraints.

## Legwork

1. Identify the data layer: the DB driver or ORM, the transaction helper, the lock primitives, the schema with its indexes. Grep for `transaction`, `$transaction`, `BEGIN`, `FOR UPDATE`, `FOR SHARE`, `lock`, `advisory`, `isolation`, `mutex`, `semaphore`, `@@index`, `CREATE INDEX`.
2. Identify the outbound clients: the shared HTTP client and each provider SDK, with their timeout and retry settings.
3. For each request, job, consumer, webhook or cron the change touches, write its **path**: entry → service → repository → DB and external calls, in order, marking which calls run inside a transaction or lock.
4. For each `await` (or future, promise, goroutine join), note whether its input depends on an earlier result.
5. For migrations, note the table sizes or row counts if the repo or its docs reveal them.

## Smells

### Lock held across I/O · high
A transaction or lock stays open while the code waits on something slow: a provider or HTTP call, a queue publish, file or object storage I/O, an email, an LLM call, a user-facing `await`. Every row it locked stays locked for that whole wait.
Evidence: the transaction's start and end lines and the slow call between them. Fix: move the call before or after the transaction. An outbox only when the call must be atomic with the write and the house already has one.

### Wide or needless lock · medium, high on hot tables
`SELECT ... FOR UPDATE` or a pessimistic lock where an atomic update (`UPDATE ... SET n = n - 1 WHERE n > 0`), a conditional write or an optimistic version check does the job; a lock filter on an unindexed column, which locks a range or the table; serializable isolation without a stated need; a loop of writes inside one long transaction; two paths taking the same locks in opposite orders (deadlock risk); a migration that rewrites or locks a large table in one statement (an `ALTER` without a concurrent or online form, a backfill in a single transaction).
Evidence: the statement and the index or isolation it relies on. Fix: the narrower primitive.

### Missing timeout · high inside a transaction or lock, medium otherwise
An outbound call (provider SDK, HTTP, queue, DB pool acquire) with no timeout, or one inherited from a library default of minutes or none. A hung provider then holds the request, the connection, and any lock around it.
Evidence: the call and the client config that lacks the timeout. Fix: the timeout, set on the shared client where the house sets it.

### Unsafe retry · high on money and messages, medium otherwise
Work that is not safe to run twice, on a path that runs twice: a provider call that creates a charge, payout, transfer, email or message without an idempotency key; a webhook or queue consumer that processes a delivery without dedupe on the event ID; a retry wrapper around a non-idempotent call; a "check then insert" without a unique constraint.
Evidence: the call or handler and the retry or redelivery that reaches it. Fix: the idempotency key, the dedupe table or unique constraint, the upsert.

### Sequential awaits · medium
Independent operations awaited one after another: two queries or provider calls whose inputs do not depend on each other, an `await` inside a loop over items that could run together. Inside a single-connection transaction the driver serializes queries anyway, so there the fix is batching, not concurrency.
Evidence: the awaits and why they are independent. Fix: `Promise.all` / `asyncio.gather` / `errgroup` (the language's form), or one batched call, with a concurrency limit when the list is unbounded.

### N+1 and repeated I/O · medium, high on unbounded lists
A query or provider call per item in a loop; the same row or resource fetched twice in one request; whole rows or tables fetched to use one field or a count; a list endpoint without pagination.
Evidence: the loop and the call inside it. Fix: the batched query, the join, the projection, the pagination.

### Missing index · medium, high on large or hot tables
A new query on a table that grows filters, joins or sorts on columns no index covers, or a new foreign key without an index on the referencing column.
Evidence: the query and the schema's index list. Fix: the index, created the way the house creates indexes on live tables.

### Hot-path blocking · medium
Synchronous CPU or I/O work on a request path or at startup: sync file or crypto calls, parsing or serializing large payloads, compiling a regex or building a client per request, long-lived closures that capture a large enclosing scope and keep it alive.
Evidence: the call and the path it sits on. Fix: the async form, the hoisted or cached instance, the struct that holds only the fields it needs.
