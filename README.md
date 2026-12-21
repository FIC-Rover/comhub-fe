# ComHub

ComHub is a frontend MVP for finding the resources available to each workspace account and managing the resources a personal agent can read.

```sh
npm ci
npm run dev
npm run lint
npm run build
```

Sign in through the demo account picker. Ava Nguyen is a workspace member and Alex Morgan is a workspace administrator. The email-only sign-in is a demo session stored in the browser tab. Resource updates, access requests, agent settings, and integration preferences use browser local storage. Clearing the `comhub.workspace.v2` key resets them.

## Source structure

- `src/App.tsx` handles routes, sessions, and shared workspace state.
- `src/features/` contains resource, account, and administration screens.
- `src/data/` holds typed models, fixtures, and the demo adapters.
- `src/ui.tsx` and `src/index.css` contain shared UI and styles.

Replace the demo adapters in `src/data/repository.ts` with authenticated API calls. Production reads and search must enforce resource permissions on the server. The backend will handle account authentication, connector authorization, provider credentials, and delegated access. Serve `dist/` with an HTML fallback for client-side routes.
