# Platform reference

Read only the sections for platforms in the deploy map. Use these commands as starting points and adjust names, regions and namespaces from the map. When `--help` disagrees with this file, trust `--help`.

Every log read must be bounded. Set the window with `--since`, `--freshness` or a timestamp filter, set the size with `--limit` or `tail`, and use one-shot reads rather than follow streams.

## GitHub (gh)

- Auth: `gh auth status`
- PR checks: `gh pr checks <pr> --watch --fail-fast`
- Runs for a commit: `gh run list --commit <sha> --json databaseId,workflowName,status,conclusion`
- Wait for a run: `gh run watch <id> --exit-status`
- Read a failure: `gh run view <id> --log-failed`
- Rerun failed jobs: `gh run rerun <id> --failed`
- Manual trigger: `gh workflow run <workflow> --ref <target>`
- Secrets and vars (names only): `gh secret list [--env production]`, `gh variable list [--env production]`
- Deployments: `gh api "repos/{owner}/{repo}/deployments?environment=production&per_page=5"`
- Protection: `gh api repos/{owner}/{repo}/branches/<target>/protection`

## Kubernetes (kubectl)

- Context: `kubectl config current-context`
- Rollout: `kubectl -n <ns> rollout status deploy/<name> --timeout=10m`
- Pods and restarts: `kubectl -n <ns> get pods -l <selector> -o wide`
- Events: `kubectl -n <ns> get events --sort-by=.lastTimestamp | tail -20`
- Logs: `kubectl -n <ns> logs -l <selector> --since=<window> --prefix --all-containers --max-log-requests=20 | grep -iE 'error|fatal|panic|exception'`
- Previous crash: `kubectl -n <ns> logs <pod> --previous --tail=50`
- Live image: `kubectl -n <ns> get deploy <name> -o jsonpath='{.spec.template.spec.containers[*].image}'`
- Secret/ConfigMap keys: `kubectl -n <ns> get secret <name> -o json | jq '.data | keys'`
- Env wiring: `kubectl -n <ns> get deploy <name> -o json | jq '.spec.template.spec.containers[].env[]?.name, .spec.template.spec.containers[].envFrom'`
- ExternalSecrets synced: `kubectl -n <ns> get externalsecret`
- Rollback: `kubectl -n <ns> rollout undo deploy/<name>`. This applies only outside GitOps.

## Argo CD

- App state: `argocd app get <app>`. Without the CLI: `kubectl -n argocd get application <app> -o jsonpath='{.status.sync.status} {.status.health.status} {.status.sync.revision}'`
- Wait: `argocd app wait <app> --sync --health --timeout 900`
- Manual sync: `argocd app sync <app>`
- History: `argocd app history <app>`
- Image Updater or a separate config repo may stand between the merge and the sync. Confirm that the new image tag landed in the tracked source.
- Rollback: revert the commit in the source Argo tracks. `argocd app rollback` only holds while auto-sync is off.

## Helm

- `helm -n <ns> status <release>`, `helm -n <ns> history <release> --max 5`
- Rollback: `helm -n <ns> rollback <release> <revision>`

## Google Cloud (gcloud)

- Context: `gcloud config get-value project`, `gcloud auth list`
- Cloud Run state: `gcloud run services describe <svc> --region <r> --format='value(status.latestReadyRevisionName,status.traffic)'`
- Cloud Run env names: `gcloud run services describe <svc> --region <r> --format=json | jq '.spec.template.spec.containers[].env[]?.name'`
- Cloud Run rollback: `gcloud run services update-traffic <svc> --region <r> --to-revisions=<prev-rev>=100`
- Cloud Build: `gcloud builds list --limit=5 --filter='substitutions.COMMIT_SHA=<sha>'`, `gcloud builds log <id>`
- Logs: `gcloud logging read '<resource filter> AND severity>=ERROR' --freshness=<window> --limit=100 --format='value(timestamp,severity,textPayload,jsonPayload.message)'`
  - Cloud Run filter: `resource.type="cloud_run_revision" AND resource.labels.service_name="<svc>"`
  - GKE filter: `resource.type="k8s_container" AND resource.labels.namespace_name="<ns>" AND resource.labels.container_name="<c>"`
- Secret Manager: `gcloud secrets list --filter='name:<NAME>' --format='value(name)'`, `gcloud secrets versions list <NAME> --filter='state=ENABLED' --limit=1`
- GKE credentials: `gcloud container clusters get-credentials <cluster> --region <r>`. Confirm afterwards that the kube context is the production one.

## AWS

- Context: `aws sts get-caller-identity`
- ECS: `aws ecs describe-services --cluster <c> --services <s> --query 'services[0].deployments'`, `aws ecs wait services-stable --cluster <c> --services <s>`
- Logs: `aws logs tail <group> --since <window> --filter-pattern '?ERROR ?Exception ?panic'`
- Lambda env names: `aws lambda get-function-configuration --function-name <f> | jq '.Environment.Variables | keys'`
- SSM names: `aws ssm get-parameters-by-path --path <prefix> --recursive --query 'Parameters[].Name'`
- Secrets Manager names: `aws secretsmanager list-secrets --query 'SecretList[].Name'`

## Vercel

- Deployments: `vercel ls <project> --prod`, `vercel inspect <url>`
- Logs: `vercel logs <url>`
- Env names: `vercel env ls production`
- Rollback: `vercel rollback <previous-url>`

## Netlify

- `netlify status`, `netlify env:list --context production`
- Deploys: `netlify api listSiteDeploys --data '{"site_id":"<id>"}'`
- Rollback: `netlify api restoreSiteDeploy --data '{"site_id":"<id>","deploy_id":"<id>"}'`

## Fly.io

- `fly status -a <app>`, `fly releases -a <app>`
- Logs: `fly logs -a <app> --no-tail`
- Secret names: `fly secrets list -a <app>`
- Rollback: `fly deploy -a <app> --image <previous-image>`

## Railway / Render / other PaaS

Use the platform CLI's status, logs and env-list commands, and fall back to its API. If neither exists, ask the user for dashboard access or a log export, and tell them which ticks you cannot verify.

## Terraform / OpenTofu

- Pending changes: `terraform plan -detailed-exitcode -lock-timeout=60s`. Exit code 2 means changes are pending.
- Find out who applies: CI (Atlantis, TF Cloud, Spacelift, a workflow) or a human. A human apply needs the user's yes.

## Migrations

Use the project's own status command against production, if the deploy map gives a safe way to reach the database: `prisma migrate status`, `alembic current`, `rails db:migrate:status`, `goose status`, `knex migrate:status`, `supabase migration list`. Otherwise, confirm the migration from the pipeline's logs.
