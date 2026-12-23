// pnpm release [patch|minor|major]  (default: patch)
// Bumps packages/ui, commits, tags vX.Y.Z and pushes; the Release workflow publishes the tag.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const bump = process.argv[2] ?? 'patch'
if (!['patch', 'minor', 'major'].includes(bump)) throw new Error(`Unknown bump "${bump}" (patch|minor|major)`)

const run = (cmd, args, opts) => execFileSync(cmd, args, { encoding: 'utf8', stdio: ['inherit', 'pipe', 'inherit'], ...opts }).trim()
const git = (...args) => run('git', args)

if (git('branch', '--show-current') !== 'main') throw new Error('Release from main only.')
if (git('status', '--porcelain')) throw new Error('Working tree is not clean.')
git('fetch', 'origin', 'main')
if (git('rev-parse', 'HEAD') !== git('rev-parse', 'origin/main')) throw new Error('main is not in sync with origin/main.')

run('npm', ['version', bump, '--no-git-tag-version'], { cwd: 'packages/ui' })
const { version } = JSON.parse(readFileSync('packages/ui/package.json', 'utf8'))

git('commit', '-am', `chore: release v${version}`)
git('tag', '-m', `v${version}`, `v${version}`)
git('push', 'origin', 'main', `v${version}`)
console.log(`Pushed v${version}. Watch the Release workflow on GitHub.`)
