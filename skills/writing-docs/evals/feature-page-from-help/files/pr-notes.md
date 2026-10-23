# PR #412 notes: pgsnap diff

- Schema diff compares tables, columns (name, type, nullability, default), indexes, constraints, sequences. Does NOT compare functions, triggers, views, grants, or comments yet. Planned for a later release.
- Data diff needs a primary key or unique index. Tables without one are skipped with a warning unless --key is given. With --key on a non-unique column, duplicate keys produce an error and the table is skipped.
- Row cap: after --max-rows differing rows in one table the diff for that table stops and the summary line says "(truncated)". Rows counted are differing rows, not scanned rows.
- Unlogged tables are included in schema diff but excluded from data diff because their contents are not in the snapshot.
- live:<dsn> target uses a REPEATABLE READ snapshot for the whole run so results are consistent. Needs SELECT on every compared table; a permission failure on one table aborts the whole run with exit code 3 (not skip).
- --format sql emits ALTER/INSERT/UPDATE/DELETE statements that would turn base into target. It is best effort: column type changes are emitted as ALTER TABLE ... TYPE without USING; generated columns are commented out. Always review before running.
- --format json shape: {"schema":[{"object":"table","name":"public.orders","change":"modified","details":[...]}],"data":[{"table":"public.orders","added":12,"removed":3,"changed":7,"truncated":false,"rows":[...]}],"summary":{"schema_changes":4,"tables_with_data_changes":2}}
- Text output: one line per schema change prefixed with +, -, ~ ; then per-table data blocks with the same prefixes; summary last: "4 schema changes, 2 tables with data changes".
- --baseline writes the target as a *.pgsnap file so a later run can use the file as <base>. Typical CI loop: snapshot staging, deploy, diff live:$STAGING_DSN against the baseline with --fail-on-diff.
- Large tables: diff reads both sides in key order and streams; memory is bounded by --max-rows worth of row diffs per table. A 50M row table with no differences takes about as long as a sequential scan on each side.
- --timeout applies per table statement; on timeout the table is reported as "timed out" and the run continues (exit 0 unless --fail-on-diff and other diffs exist).
- Env vars: PGSNAP_STORE (same as --store), PGSNAP_MAX_ROWS, PGSNAP_TIMEOUT. Flags win over env vars.
- Related existing pages on the site: /snapshots (taking snapshots), /list (listing), /restore, /ci (CI recipes), /configuration.
