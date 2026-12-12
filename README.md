# Team1 UI

`@avalancheteam1/ui`: Team1 React component library (Base UI + Tailwind CSS 4, one theme file) with a demo site and agent-readable docs.

## Layout

| Path | What |
| --- | --- |
| `packages/ui` | The `@avalancheteam1/ui` library: `src/<component>.tsx` (one entry per file), `src/theme.css`, `DESIGN.md` (rules and per-component reference), tests in `test/` |
| `apps/docs` | Demo site (Vite): one page per component, live examples with copyable code, dark/light switch. Examples live in `src/examples/<component>.tsx`; Playwright specs in `e2e/` |

Start with `packages/ui/DESIGN.md` to use the library: install, Tailwind setup, theming knobs, rules and every component.

## Commands

Requires Node 24+ and pnpm. Run from the repo root.

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

CI (`.github/workflows/ci.yml`) runs lint, typecheck, test, build and the Playwright e2e specs (`pnpm --filter docs test:e2e`) on every push and pull request.

`pnpm test` includes the coverage test, which builds `packages/ui` with tsup and checks the exports map, `dist/`, `DESIGN.md` and the docs examples against each other.

## Demo site

```bash
pnpm --filter docs dev       # dev server with hot reload
pnpm --filter docs build     # static build into apps/docs/dist
pnpm --filter docs preview   # serve the static build
pnpm --filter docs test:e2e  # Playwright + axe against the built site (run pnpm build first)
```

The docs app resolves `@avalancheteam1/ui/*` to `packages/ui/src`, so `dev`, `typecheck` and `test` need no prior library build.

## Deploy (Cloudflare Workers)

The demo site ships as a static-assets Worker, configured in `wrangler.jsonc` (serves `apps/docs/dist`). Response headers live in `apps/docs/public/_headers`.

```bash
pnpm --filter docs build
pnpm dlx wrangler deploy     # first run opens a browser login
```

With Workers Builds (Git integration), keep the root directory at the repo root and set the build command to `pnpm --filter docs build`; the default deploy command `npx wrangler deploy` picks up `wrangler.jsonc`.

## World map dots

The WorldMap component draws from a precomputed `world-dots.json`. To regenerate it from Natural Earth data:

```bash
pnpm --filter @avalancheteam1/ui build:dots
```

## Adding a component

Add `packages/ui/src/<name>.tsx`, its entry in `packages/ui/package.json` `exports`, a docs example `apps/docs/src/examples/<name>.tsx` and a section in `packages/ui/DESIGN.md`. The coverage test fails until all four exist.

Scaffold all of it with `pnpm --filter @avalancheteam1/ui new-component <kebab-name> "<one-line description>"`: it creates the source, docs page, docs example and test, and adds the `exports` entry and the DESIGN.md table row (it refuses to overwrite existing files).
