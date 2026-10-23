# S3 backend facts (PR #418)

- Select with --backend s3 or PGSNAP_BACKEND=s3. Bucket via --bucket or PGSNAP_BUCKET (required). Optional key prefix via --prefix / PGSNAP_PREFIX (default: none, objects go at bucket root under <database>/).
- Credentials: standard AWS chain (env vars AWS_ACCESS_KEY_ID/AWS_SECRET_ACCESS_KEY/AWS_SESSION_TOKEN, then AWS_PROFILE / shared config, then instance/IRSA role). No pgsnap-specific credential flags.
- Region: AWS_REGION / AWS_DEFAULT_REGION, or PGSNAP_S3_REGION to override just for pgsnap. Default: us-east-1 if nothing set.
- Custom endpoint for S3-compatible stores (MinIO, R2, Ceph): PGSNAP_S3_ENDPOINT. Path-style addressing is forced on when an endpoint is set. Tested with MinIO and Cloudflare R2.
- Object layout: <prefix>/<database>/<name>.pgsnap and <prefix>/<database>/<name>.json (same manifest as local). `pgsnap list` only fetches the .json manifests.
- Uploads are multipart with 64 MiB parts (PGSNAP_S3_PART_SIZE, in MiB, min 5). Incomplete multipart uploads are aborted on error; configure a bucket lifecycle rule to clean up any left behind by a killed process.
- Server-side encryption: PGSNAP_S3_SSE = none | aws:kms | AES256 (default AES256). With aws:kms, PGSNAP_S3_KMS_KEY_ID picks the key; unset uses the bucket default key.
- Storage class: PGSNAP_S3_STORAGE_CLASS (default STANDARD). Snapshots in GLACIER or DEEP_ARCHIVE cannot be restored or diffed until restored to a readable class; pgsnap reports error code `object_archived` and exit code 3.
- Needed IAM actions: s3:PutObject, s3:GetObject, s3:DeleteObject, s3:ListBucket, s3:AbortMultipartUpload (and kms:Encrypt/Decrypt/GenerateDataKey when using aws:kms).
- prune works the same as local (PGSNAP_KEEP), deletes oldest objects per database.
- Compression: same PGSNAP_COMPRESSION setting as local applies.
- Not supported: S3 Object Lock buckets in compliance mode (prune fails with `object_locked`); requester-pays buckets.
- Changelog items for v0.12.0 besides S3 (#418):
  - Added `pgsnap diff --format sql` (#412)
  - Fixed `pgsnap restore` leaving a half-restored database when the connection dropped mid-COPY; restore now runs in a single transaction and rolls back (#420)
  - Fixed `pgsnap list --json` emitting invalid JSON when a manifest was missing (#415)
  - Docs: added the Backends section (#421)
