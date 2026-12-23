# Voice activity dashboard

The release candidate supports sign-in, password reset, and viewing your own 200 most recent activity events. The CSV includes only timestamps and fixed event labels. Free-form action strings and legacy communication fields never appear in this view or download.

The separate portfolio demo does not represent this build. The shared rules permit owner-only access. Cross-account monitoring, global administration, alerts, sign-up, favourites and remote editing are unavailable. Earlier prototype components remain outside the route graph.

## Deployment boundary

The mobile repository owns shared rules and functions. This repository configures Hosting only. Before deploying, verify the Firebase project and Hosting site independently. Check whether the legacy password function is deployed. Disable it with a targeted backend change if present. The local retirement stub does not change a deployed function. Never deploy the dashboard as the default functions codebase.

## Local board support experiment

Use synthetic accounts with the mobile project's experimental rules and Authentication and Database emulators on 127.0.0.1 ports 9099 and 9000. Use project demo-voice-rules and database URL https://demo-voice-rules-default-rtdb.firebaseio.com with a placeholder API key. Serve on 127.0.0.1. Only that local project and host expose /support. An invited helper can confirm and submit one word. The account owner must review it separately. No automatic board changes occur.

## Run it

You need Node 22 and npm.

```bash
git clone https://github.com/mcneillium/ai-powered-aac-dashboard.git
cd ai-powered-aac-dashboard
npm ci
npm start               # http://localhost:3000
```

Firebase settings are read in [`src/firebaseConfig.js`](src/firebaseConfig.js). Point them at your own Firebase project.

## Tests

```bash
npx craco test --watchAll=false
```

CI runs tests under src, including the login flow, and a production build.

## History

The original Create React App README is kept at [docs/archive/README-CRA.md](docs/archive/README-CRA.md), with two old patch files that used to sit at the top level of the repository.
