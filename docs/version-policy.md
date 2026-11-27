# Version and compatibility policy

Ceremony uses automated version discovery and CI validation. New versions must be reviewed and tested before they become part of the project.

## Automated dependency checks

GitHub Dependabot checks npm dependencies and GitHub Actions every week. It opens pull requests rather than silently changing the project.

Every update pull request must pass the CI workflow:
- `npm ci` using the committed lockfile;
- `npm audit --audit-level=moderate`;
- TypeScript typecheck;
- self-hosted backend checks and platform adapter syntax checks;
- unit tests;
- production build.

Major-version updates are not ignored. They require review because they may contain breaking changes.

## Scheduled compatibility check

The CI workflow also runs every Monday against the currently committed dependency lockfile. This catches newly disclosed dependency vulnerabilities or failures caused by changes in the hosted runner/toolchain, even when no code was pushed.

## Runtime and platform versions

A scheduled platform compatibility checker should track the official Telegram Bot API and Mini Apps documentation relevant to bot launch, Mini App initialization, authentication, viewport behavior, and supported client APIs. It should not treat Telegram Widgets or Telegram Serverless as target platform dependencies. If a tracked platform contract changes, CI should raise a review prompt rather than silently assuming compatibility.

- Node.js: CI uses the Node.js 22 line. Local development should use Node.js 22.
- npm dependencies: `package-lock.json` is authoritative; use `npm ci` in CI.
- Telegram Bot API and Telegram Widgets: implementation must be checked against the official Bot API documentation and changelog before changing API calls or widget behavior.
- Telegram Serverless: SDK method signatures, handler payloads, schema behavior, and deployment/runtime constraints must be checked against the current official Serverless documentation.

Dependency automation and documentation-drift checks cannot prove compatibility with Telegram's hosted runtime. The bot launch flow, Mini App initialization, and authenticated API integration require tests in real Telegram clients before a release is considered playable.

## Update policy

1. Discover an update.
2. Open a separate update pull request.
3. Run the full CI suite.
4. Review release notes and breaking changes, especially for major updates and Telegram platform changes.
5. Merge only after CI passes and the change is understood.

No dependency or platform update should be deployed automatically to the live bot.
