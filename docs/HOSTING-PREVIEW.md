# Dashboard hosting checks

The public dashboard supports email sign-in and the current account's own activity. The linked helper pilot runs only on loopback with demo-voice-rules. A hosted preview is accessible to anyone with the link. It does not isolate Firebase data or make a project a sandbox.

1. Use a clean checkout and npm ci. Run npm test -- --watchAll=false --runInBand and node --test scripts/hosting-preview.test.cjs scripts/retirement.test.cjs scripts/schema-parity.test.cjs.
2. Prepare the release environment independently. A CI placeholder build cannot authenticate. Use synthetic accounts in an isolated, verified staging project. Set GENERATE_SOURCEMAP=false before npm run build. Inspect the build for stale data, configuration, maps and files copied from public.
3. Use firebase.preview.json only with a preview channel. This configuration pins site commai-b98fe and serves build, omitting policy drafts, hidden files, maps and logs. Direct navigation to /login and /logs uses the application shell. Unknown paths and unpublished policy URLs should return HTTP 404. Verify that unauthenticated /logs redirects to sign-in. Check browser history, offline transitions, account switching and denial with synthetic users.
4. Verify the current live release, its retrievable rollback version and the intended site before promotion. Keep this preview separate from live. Its noindex headers and missing public policy pages make it unsuitable for a direct clone to live. Review controller, contact, retention, deletion and public policy content independently. Never deploy Functions or database rules from this repository.

## Database compatibility

Read only userLogs under the current UID. The timestamp query requests at most 200 recent records. The verified 23 December deployment adds a timestamp index to the account log path. Check that this index remains in place before publishing. The hosting workflow never deploys database rules. UTC timestamps are numeric epoch milliseconds. Use only the common log fields accepted by older and proposed rules. Keep arbitrary metadata out of browser storage and avoid persisting private messages.
