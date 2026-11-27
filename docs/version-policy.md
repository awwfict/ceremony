# Version and compatibility policy

Ceremony uses automated version discovery and CI validation. New versions must be reviewed and tested before they become part of the project.

## Automated dependency checks

GitHub Dependabot checks npm dependencies and GitHub Actions every week. It opens pull requests rather than silently changing the project.

Every update pull request must pass the CI workflow:
- `npm ci` using the committed lockfile;
- `npm audit --audit-level=moderate`;
- TypeScript typecheck;
- backend syntax/type checks appropriate to the actual backend runtime;
- unit and integration tests;
- production build.

Major-version updates are not ignored. They require review because they may contain breaking changes.

## Scheduled compatibility check

The CI workflow also runs every Monday against the currently committed dependency lockfile. This catches newly disclosed dependency vulnerabilities or failures caused by changes in the hosted runner/toolchain, even when no code was pushed.

## Runtime and platform versions

Compatibility checks should track the technologies actually used by the browser client, backend runtime, database driver, and deployment environment. Check official release notes and documentation for:
- Node.js and npm versions used by CI and production;
- React, Vite, TypeScript, and browser compatibility;
- backend framework and database driver versions;
- database engine and migration compatibility;
- GitHub Actions runner and action versions.

Do not monitor Telegram Bot API, Telegram Widgets, Telegram Serverless, or other unrelated platform changelogs as project release gates. The checker configuration in docs/platform-compatibility.json must match the actual project stack; remove obsolete platform checks rather than treating them as required compatibility.

Dependency automation and documentation-drift checks do not prove production compatibility. Validate the application on the supported browsers and the owner's actual server environment before release.

## Update policy

1. Discover an update.
2. Open a separate update pull request.
3. Review release notes and breaking changes.
4. Run the full CI suite, security checks, and relevant browser/backend integration tests.
5. Verify compatibility with the actual production runtime and database.
6. Merge only after CI passes and the change is understood.

Do not deploy dependency or platform updates automatically to production.
