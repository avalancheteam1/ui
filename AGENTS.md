# Team1 UI

`@avalancheteam1/ui`: the Team1 React component library (Base UI primitives, Tailwind CSS 4, one theme file), published on npm, with a demo site and agent-readable docs. This file is for people and agents who change the library. `packages/ui/DESIGN.md` is the rule book for apps that use it; its Rules section applies here too.

## Read before you change

- Anything in `packages/ui`, or a component's example or e2e spec in `apps/docs`: read `packages/ui/AGENTS.md`. It holds the component requirements and the review checklist.
- Any component: also the Rules section of `packages/ui/DESIGN.md`.
- Before building something new: `packages/ui/COMPONENTS.md`, the index of what already exists.

## Commands

Node 24+ and pnpm only (`engine-strict` is on). Run from the repo root.

- Full check, same as CI: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, then `pnpm --filter docs test:e2e`. The e2e run serves the built docs site, so it needs the build first.
- `pnpm test` builds the library once with tsup, so it is slow. A single file: `pnpm --filter @avalancheteam1/ui exec vitest run test/button.test.tsx`.
- `pnpm --filter @avalancheteam1/ui new-component <kebab-name> "<description>"` scaffolds a component (details in `packages/ui/AGENTS.md`).
- `pnpm release` commits, tags and pushes, and the tag publishes to npm. Run it only when asked.

## Design principles

- **Every component meets every requirement** in `packages/ui/AGENTS.md`. There is no "simple component" exemption: a rule that all components but one follow is a bug in that one.
- **A rule only holds if a test enforces it.** Rules that lived only in prose drifted (callback names, label props, direction classes) until each got a guard. When you add a rule, add its guard to `packages/ui/test/guards.test.ts` in the same change.
- **No app assumptions.** The library never imports a router, a data layer or a framework. Navigation goes through the link the app registers with `LinkProvider`, or a `render` prop.
- **A redesign is one file.** Every colour, radius, font, height and shadow is a `--t1-*` property in `packages/ui/src/theme.css`.

## Conventions

- **Dependencies**: ask before adding one. Do not add Radix, Ariakit, framer-motion / motion, react-icons, Next.js or a router; use Base UI, `lucide-react` icons, `sonner` toasts and `cn()` from `packages/ui/src/utils.ts`.
- **Demo pages**: in `apps/docs/src/examples/<name>.tsx`, every export ending in `Example` is rendered with its source.
- **Docs site**: hash-routed Vite app, deployed as Cloudflare Workers static assets (`wrangler.jsonc`). It resolves the library to `packages/ui/src`, so `dev`, `typecheck` and `test` need no library build.
- **A scoped lint disable needs its reason** as a comment in `eslint.config.js`.

## How to work
- **Decide small things yourself.** Pick the sensible option for anything small and reversible, and list those decisions at the end. Ask first about database schema, auth, privacy, money, new dependencies and anything that cannot be undone. Say so when a simpler approach exists.
- **Simplicity.** Minimum code that solves the problem: no features, abstractions, configurability or error handling for cases that weren't asked for or can't happen.
- **Surgical changes.** Every changed line traces to the request. Match the existing style. Remove what your change made unused; list other problems you notice at the end and leave them alone.
- **Verify.** Turn the task into a check (a bug fix starts with a failing test) and loop until it passes. Test what you changed, then run the full check once at the end and report its result.
- No em dashes (U+2014): use a hyphen, comma, colon or parentheses. No filler or pleasantries.
- No git commands or commits unless explicitly asked. The user handles git.
