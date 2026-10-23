# Brief: data analyst

Your question: **where does this feature's data live, and what is the precedent for everything it needs there?** You read the prototype's data sections (its baseline data and live state) and the repo's persistence and domain layer, and map one onto the other.

## Legwork

1. **Prototype:** in the outline, the baseline data and live state sections. List each collection with its fields and the types the values imply.
2. **Rules:** every AGENTS.md, CLAUDE.md, ADR and lint rule on the schema, migration, domain and job paths. Numeric and money rules, ID rules, soft-delete and audit-column rules.
3. **Schema:** the ORM schema or migrations for every entity the design spec and the collections touch: fields, types, constraints, indexes, relations, enums.
4. **Precedents**, one each with `path:line`: a recent migration of the same kind (new table, new column with backfill, enum change); a state machine; a transaction; a lock or idempotency guard; a background job or scheduled task; a seed or fixture loader; a domain-function test and a DB integration test.
5. **Existing capability:** grep for each rule the design spec names (eligibility, limits, status transitions). It may already exist as a domain function.

## Dossier: `<work dir>/dossiers/data.md`

- **Rules binding:** one line each, with `path:line`.
- **Collections → schema:** one row per prototype collection field: the prototype line · the existing model and field it maps to, or `new` · type match or mismatch.
- **Entities touched:** per existing entity, the facts the spec will rely on: fields, constraints, indexes, who writes it today.
- **Precedents:** one line each, as above.
- **Existing capability:** rules already implemented, with location.
- **Libraries:** the dependencies this layer uses for jobs the feature needs (ORM, validation, dates, money, queues), with manifest and usage locations.
- **Risks:** large or hot tables, lock-prone writes, backfills over many rows, numeric precision traps.
- **Recommendations:** each marked as such and tied to the facts above.
- **Coverage:** `collections a/a, fields b/b mapped`.
