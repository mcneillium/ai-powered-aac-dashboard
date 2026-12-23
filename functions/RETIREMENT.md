# Retiring the legacy password function

This directory is a source candidate only. The dashboard configuration remains Hosting-only. Hosting cannot retire an existing cloud function. The Admin SDK package satisfies the Functions SDK peer dependency. The handler never imports it or reads the input.

1. From this directory on Node 22 run npm ci --ignore-scripts, npm run lint, npm audit and node --test retirement.test.js ../scripts/retirement.test.cjs.
2. In the backend release workspace verify the exact existing project, function name, region, v2 HTTPS trigger, owning codebase, revision and effective IAM including inherited grants. Stop if absent or mismatched. Check for legacy dependencies, record rollback and verify backups. Never re-enable a password writer as a rollback.
3. Stage the stub in the verified owning codebase with its matching dependencies. Preserve other exports, confirm discovery has no unrelated changes and check that access cannot broaden. Use the single function selector for setUserPassword with the explicit staging project. Do not use a broad deploy, forced deletion or the dashboard as the default functions source.
4. Verify anonymous denial at the platform and an empty 410 for an authorized synthetic request in staging. Check there are no account changes or sensitive logs. Verify both old and current clients with synthetic accounts. Obtain required release signoff before applying the same scoped update in production.
5. Verify revision, effective IAM and denial again. If verification fails, retain restricted access, halt release and forward-fix.
