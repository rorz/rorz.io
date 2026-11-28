ALWAYS review ALL RELEVANT skills for every task or change, which can be [found here.](./skills)

# Project contract

- Use Bun for installs, scripts, tests, and one-off executables.
- Treat root `package.json#scripts` as repo commands and workspace scripts as package commands.
- Run `bun run verify` before handing work back.
- Use App Router conventions under `apps/web/app/`; Vinext supplies the Next.js-compatible runtime.
- Do not start or replace a development server unless the user asks. If one is already running, reuse it.
- Deploy or publish only when the user explicitly requests that deployment. This includes remote previews and triggering deployment workflows. A production URL in a feature request is not permission to deploy.
- Keep `.zed/tasks.json` in sync by running `bun run pokayoke:fix` after script changes.
- Keep repository policy in `.pokayoke/rules` and add focused tests beside each local rule.
- Add tests only when they protect an important, non-obvious failure mode: security boundaries, routing or data contracts, non-trivial transformations, or a demonstrated regression. Do not test static markup, Tailwind classes, trivial component composition, library behaviour, or implementation details. Prefer focused pure-logic tests; every test should have a distinct failure it meaningfully guards against.
- ALWAYS run `bun run check` before completing a task. UNLESS you are SURE the check result contains issues completely unrelated to your changes (advise the human nonetheless if this is the case!).
