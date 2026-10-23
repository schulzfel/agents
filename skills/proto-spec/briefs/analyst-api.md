# Brief: API analyst

Your question: **how does a request become a change in this repo, and which procedures does this feature reuse, extend or add?** You read the prototype's functions that change state and the repo's API, access, error, provider and logging layers.

## Legwork

1. **Prototype:** in the outline, the functions that change the live state (writers). For each: arguments, the checks it makes, each refusal and its line, the state it produces.
2. **Rules:** every AGENTS.md, CLAUDE.md, ADR and lint rule on the API, service and provider paths.
3. **One precedent end to end:** the procedure closest to this feature, from router to operation to repository, with `path:line` at each hop: input and output schema conventions and DTO naming, the guard, the permission check, the tenancy filter, the transaction, the error thrown and how it reaches the client.
4. **Access:** where permission keys are defined, how roles or presets get them, how a page or procedure checks them, and how every read is scoped to the caller's tenant.
5. **Errors:** the error model (codes, classes), the mapping to the client, and where the UI renders each kind.
6. **Providers:** for every provider the feature touches, the client or adapter, its timeout and retry settings, its owned types, and the webhook handler precedent if any.
7. **Observability:** the logger, the audit trail, and one log call and one audit event to copy.
8. **Existing capability:** for each writer, grep for a procedure that already does it.

## Dossier: `<work dir>/dossiers/api.md`

- **Rules binding:** one line each, with `path:line`.
- **Precedent walk:** the end-to-end hops above.
- **Writers → procedures:** one row per prototype writer: the prototype line · the existing procedure to reuse or extend (with `path:line`), or `new` · its refusals and their lines · permission and tenancy it needs.
- **Access:** keys, presets, checks, tenancy scoping, with locations.
- **Errors:** the model, the client mapping, the rendering locations.
- **Providers:** adapters, settings, owned types, gaps (missing timeout, idempotency key, mapping).
- **Observability:** logger, audit, the calls to copy.
- **Libraries:** the dependencies this layer uses for jobs the feature needs (validation, HTTP clients, provider SDKs, retries), with manifest and usage locations.
- **Recommendations:** each marked as such and tied to the facts above.
- **Coverage:** `writers a/a mapped`.
