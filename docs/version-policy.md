# Version and compatibility policy

Ceremony's current target is a browser-only React, TypeScript and Vite game. Continuous integration checks the web client and reusable game-rule modules; it does not validate or deploy a backend or Serverless runtime.

## Dependency checks

GitHub Dependabot reviews npm and GitHub Actions dependencies and opens pull requests rather than silently changing the project. Updates should pass `npm ci`, dependency audit where supported, TypeScript typecheck, unit tests and production build. Major-version changes require review of release notes and breaking changes.

## Runtime versions

- Local and CI development use Node.js 22.
- `package-lock.json` is authoritative; CI uses `npm ci`.
- The app is static browser software in this phase. No SDK-bound Telegram or Serverless runtime compatibility check is required.

## Update policy

1. Review an update in a separate change.
2. Run the web client typecheck, unit tests and production build.
3. Review security advisories and breaking changes.
4. Do not auto-deploy runtime or backend services from dependency updates.
