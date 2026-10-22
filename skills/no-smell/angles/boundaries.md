# Angle: what leaves the system

Your question: **what reaches the outside, whose is it, and in what shape?** Data from providers, the database and thrown errors flows outward through every layer, and requests flow inward. You trace each **source** to each **sink**, and each inbound request to the data it reads, and report what crosses that should not.

- **Sources:** provider clients (third-party SDKs and HTTP clients: payments, banking, KYC, email, messaging, LLMs, maps), DB rows and ORM entities, thrown errors and rejected promises.
- **Sinks:** API responses (REST, GraphQL, RPC), server-rendered props and frontend state, websocket and SSE events, outgoing webhooks, public SDK return values, logs, traces, metrics, the error tracker.

## Tools

Run the ones the repo has: `semgrep` or the security lint plugin with its configured rules, and the logger's redaction config as the list of fields already protected.

## Legwork

1. Learn the **ownership model**: the tenant or account entity, how the caller's identity reaches a handler (session, token, request context), and the house way of scoping a query to it (a tenant filter, row-level security, a scoped repository).
2. List the sources the change creates, reads or passes along, and the sinks it writes to.
3. For each source, follow the value layer by layer (provider adapter → repository → service → controller or resolver → serializer or DTO → frontend), recording at each hop whether it is mapped to an owned type, passed whole, spread (`...response`) or partially picked.
4. For each inbound handler, follow its input from the edge to the first use, noting where it is validated and where it is scoped to the caller.
5. For each error path, follow the error from where it is thrown to the response the client sees and the log line written.

## Smells

### Cross-tenant read · high
A query or provider call reads or writes by an ID the caller supplied, without scoping it to the caller's tenant, account or ownership: `findById(params.id)` where siblings use `findFirst({ id, orgId: ctx.orgId })`, a list endpoint without the tenant filter, a provider resource fetched by an ID taken from the request. A caller who guesses or enumerates an ID reads another customer's data.
Evidence: the handler, the query, and the house scoping it skips. Fix: the scoped query or repository.

### Provider leak · high
Provider data reaches an API user or the frontend: the provider's object returned whole or spread, the SDK type used in a public contract, provider IDs, names, status strings, enums, raw error codes or internal fields in a response, the provider's name in a public error code, URL or field name. Check every layer, not just the response: a repository or service that returns the provider's shape carries the leak to every caller. A serializer that omits a denylist of fields leaks every field the provider adds later; the owned shape is an allowlist.
Evidence: the hop where the provider shape crosses into the public one, as path:line, and the field that leaks. Fix: map to an owned domain type at the provider adapter, and build the response from an allowlist.

### Over-fetching · low, high when the extra fields are sensitive
A response or frontend payload carries more than its consumer uses: the full entity or ORM row where the screen renders three fields, nested relations included by default, internal flags, audit columns, other users' data in an embedded list. Every extra field is one a later change can leak.
Evidence: the payload's fields against the fields the frontend or API contract reads. Fix: select only the fields used, in the house's existing way; a new DTO layer only where the house already uses one.

### Unvalidated input · medium, high when it reaches a query, a provider or money
Request data (body, params, query, headers, webhook payloads) reaches the service or data layer without passing through a schema at the edge: a raw `req.body` passed to the ORM, a `JSON.parse` result cast to a type, a webhook handled before its signature is verified, a mass assignment of the body onto an entity.
Evidence: the edge, the first use, and the missing validation between them. Fix: the house schema at the edge, the explicit field mapping, the signature check.

### Error leak · high
An error reaching the client exposes the implementation: a stack trace, `err.message` from the DB, ORM, a provider or an SDK, SQL, file paths, hostnames, internal IDs, raw validation-library output, an exception's text inside a 500.
Evidence: the throw site, the handler and the response line. Fix: a stable error code plus a safe message for the client, with the detail in the log under a correlation ID.

### Sensitive log · high
Secrets, tokens, credentials, PII, full provider payloads or full request bodies written to logs, traces or the error tracker.
Evidence: the log call and the field. Fix: log the identifiers, or add the field to the logger's redaction.
How well a log line is written (level, structure, context) belongs to the conventions agent.
