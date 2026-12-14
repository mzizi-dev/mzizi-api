# AGENTS.md — mzizi-api (formerly mzizi-api-gateway)

> Vendor-neutral instructions for any AI agent working in this repository. See
> [`README.md`](./README.md) for the status, the data pipeline and the cutover
> steps, and [`CONTRIBUTING.md`](./CONTRIBUTING.md) for the change procedure.

## What this repo is

The repository is `mzizi-dev/mzizi-api`, formerly `mzizi-api-gateway`. The Worker name,
the package name and the `X-Mzizi-Source` header still say `mzizi-api-gateway`; changing them
is a deploy decision, not part of the rename. It is the Mzizi API, one of the four API
gateways (see README, "The four API gateways"). Only this one is the registry API.

A **Rust (workers-rs) Cloudflare Worker** serving `api.mzizi.dev`, the
Mzizi registry API. It is production since 2026-11-17 (owner approval, mzizi-api#156).
The TypeScript (Hono) Worker it replaced stays in `src/` and `wrangler.ts.jsonc`, for
rollback and parity. **Owner decision, 2026-09-28:** the API Worker is Hono,
running its own API, and nothing touches Supabase except the Mzizi console. That
replaces this repo's earlier "pure-Rust `workers-rs`" position. The Rust proxy is
retired and its sources are gone.

**Owner decision, 2026-11-17: Mzizi is Rust-first, and the API moves to Rust**
(mzizi-api#156). The runtime is being ported to `workers-rs` in
`crates/mzizi-api-worker`, with every response body typed in
`crates/mzizi-api-types` (published to crates.io for mzizi-cli). `wrangler.jsonc`
builds the Rust Worker through `scripts/build-rust.sh`; `wrangler.rust.jsonc` is the
same build with no route, for side-by-side runs; `wrangler.ts.jsonc` is the TypeScript
Worker, for rollback and parity. A route change lands in every config that declares
one, in the same pull request, and the CI `rust` job runs parity between the two
Workers. All of them serve the same `src/data/*.json`.

Every route answers from JSON generated at build time out of
`mzizi-dev/mzizi-registry`'s repository files, at the commit pinned in
`scripts/registry-ref.json`, and bundled into the Worker. No origin, no proxying,
no database, no Supabase client.

**Read README's "Status" section before touching deployment.** This Worker has
served `api.mzizi.dev` since 2026-09-29, and a merge to `main` deploys to it.

## Build, test, run

```bash
npm ci
npm run build:data      # checkout the pinned registry ref → src/data/*.json
npm run typecheck
npm test                # offline route tests
npm run check           # vp check: format, lint, type check (vp fmt to fix)
npm run dev             # wrangler dev (wrangler.jsonc: the Rust Worker), http://localhost:8787
npm run parity          # live api.mzizi.dev vs local; must report 0 unexplained
npx wrangler deploy --dry-run -c wrangler.ts.jsonc --outdir=.wrangler/dryrun

# The Rust Worker (production). scripts/build-rust.sh does the data step, the toolchain
# (rustup if cargo is missing; rust-toolchain.toml pins it) and worker-build.
bash scripts/build-rust.sh
cargo fmt --all --check
cargo clippy --all-targets -- -D warnings
cargo test
npx wrangler dev --port 8789                        # wrangler.jsonc, the production build
npx wrangler dev -c wrangler.ts.jsonc --port 8787   # the TypeScript Worker (rollback)
node scripts/parity.mjs --baseline http://localhost:8787 --candidate http://localhost:8789
```

`src/data/` and `.registry/` are generated and gitignored. Never commit them, and
never hand-edit generated data. Change the pin or the registry instead.
`build-data.mjs` is also wrangler's `build.command`. It rewrites a file only when
its content changes, because `wrangler dev` watches `src/` and would otherwise
restart forever.

## Changing a route

- **The contract is api.mzizi.dev's, and parity is the test.** A route change
  must leave `npm run parity` at 0 unexplained differences. An intentional
  difference goes into `EXPECTED` in `scripts/parity.mjs` with its reason, and
  into the PR description.
- **Reuse the registry's readers, don't reimplement them.** Data shapes come from
  `scripts/extract.ts`, which calls mzizi-registry's own `lib/*` functions.
  Route handlers in `src/routes/` do only the per-endpoint projection, mirroring
  the registry's last `app/api/v1/**/route.ts` handlers (mzizi-registry
  270af9f). The one query-time computation, `/v1/search`, lives in
  `src/search.ts`, and the projections for docs, AI instructions, versions and
  discovery live in `src/projections.ts`. `extract.ts` runs the registry
  handlers ported into `scripts/registry-handlers/` (with `next/server`
  stubbed, against the pinned registry's `lib/`) and fails the build if either
  disagrees with them. Change both sides together, or neither.
- **The registry has no route handlers any more.** mzizi-registry#389 removed
  its Next.js app on 2026-10-02: the registry is the registry and nothing else,
  and this Worker is the API. Nothing here may import the registry's `app/`
  tree. `scripts/registry-handlers/` holds the six handlers the build checks
  against, ported from 270af9f. Don't edit them to make a check pass: an
  intentional change to one of those routes changes the copy and `src/` in the
  same pull request, with a CHANGELOG entry and the parity difference recorded.
- **The API is read-only.** Every `/v1/*` route is a `GET`. Other methods get
  `405` (`OPTIONS` gets `204` + `Allow`). There's no write path. Don't add one.
- **No Supabase, ever.** The registry holds no database, and
  `scripts/supabase-stub.mjs` makes the build fail if a registry reader ever
  imports the client again. `/v1/ui/{name}/docs`, `/v1/search` and
  `/v1/ai/instructions/{name}` serve from files (README, "File-backed routes").
  `/v1/ui/{name}/versions` stays `503`: version history is console-owned data
  (README, "Not served from files"). Don't add a database to serve it.
- **Rust first.** Mzizi Roots (Rust components) are the direction; React/TSX
  components are deprioritised but keep working. Present a Rust implementation
  first where one exists. Roots routes follow the registry's Roots RFC
  (`docs/roots/RFC-roots.md` in mzizi-registry, proposed); don't add
  Roots-specific routes here ahead of it (README, "Mzizi Roots").

## Deployment: read this before touching `wrangler.jsonc`

Cloudflare Workers Builds, on push to `main`, deploys to `api.mzizi.dev`.
**`wrangler.jsonc` declares that custom domain** (moved here from the registry
Worker on 2026-09-29) and builds the Rust Worker (cutover 2026-11-17, `build.command`
`bash scripts/build-rust.sh`). Do not point it back at `src/index.ts` except as a
deliberate rollback: `wrangler.ts.jsonc` is the TypeScript config for that. Keep the
route a **bare hostname**, with no `/*` and no `zone_name` (the three-field form broke
`mzizi-mcp` and the console):

```jsonc
"routes": [{ "pattern": "api.mzizi.dev", "custom_domain": true }],
```

**Workers Builds previews upload a version without applying routes**, so a route
error only shows on the production deploy. The same commit can be green on a PR
and red on `main`.

## The registry pin moves by hand

No bot moves `scripts/registry-ref.json` (owner, 2026-11-04: "Remove the pin bot I
think it more of a problem than an advantage"). Move it in a pull request into
`staging`: set `ref` to the mzizi-registry commit, run `npm run build:data`,
`npm run typecheck`, `npm run check` and `npm test`, then `npm run parity`, and
record each intended difference in `EXPECTED` in `scripts/parity.mjs` (README,
"Moving the registry pin"; CONTRIBUTING.md has the detail).

- **A pull request that moves the pin needs a changelog entry**, like any
  other change to a served response.
- **The bump reaches `main` with the next release pull request**, not by a
  separate merge to `main`.
- **`--strict` parity ignores `EXPECTED`** on any pull request that doesn't edit
  `scripts/parity.mjs`. After a pin move deploys, its `EXPECTED` entries are
  stale; a later change may prune them.

## Changelog (hard rule)

Owner's rule, 2026-09-30: "changelogs are super important".

- **Every pull request that changes behaviour, an API response, a dependency,
  a default, the registry pin or a documented fact adds an entry under
  `## [Unreleased]` in `CHANGELOG.md`**, in the same pull request. Use the Keep
  a Changelog headings (Added, Changed, Deprecated, Removed, Fixed, Security),
  mark breaking changes **Breaking**, and say what changed for a caller of the
  API, not the commit text.
- The `changelog / entry required` check (`.github/workflows/changelog.yml`)
  fails a pull request without one. It is exempt for pull requests that touch
  only `.github/`, lockfiles or lint config, for pull requests labelled
  `no-changelog` (pure CI, lint or typo changes), and for pull requests
  authored by `dependabot[bot]`. A pull request that moves the pin needs an
  entry.
- The logic is `scripts/changelog-gate.sh`, tested by
  `scripts/changelog-gate.test.sh`. Keep both identical to the copies in the
  other Mzizi repositories.

## Merge convention

Read off the repo settings and the rulesets on 2026-10-21 and 2026-11-03; they
are the authority if this drifts.

- **Merge method.** Squash merges through the merge queue:
  `gh pr merge <n> --squash --auto`. Never `--admin`. The squash commit keeps
  every commit message in its body (`COMMIT_MESSAGES`), so the per-commit
  reasoning is preserved. Rebase and merge commits are disabled (repo settings
  and rulesets, 2026-10-21). Org admins can bypass those rulesets; agents
  never do.
- **The queue rules (target config).** `merge-queue-staging` is to read
  SQUASH (it was REBASE) with `min_entries_to_merge_wait_minutes` 0 (it was
  5); it builds and merges up to 5 entries, groups ALLGREEN, and times a
  check out at 60 minutes. `merge-queue-main` stays MERGE. On `staging`,
  `required_linear_history` stays on, required reviews are 0, thread
  resolution is required and non-fast-forward pushes are blocked. The owner
  applies the change in the repo rulesets. Until `merge-queue-staging` reads
  SQUASH/0 (check with `gh api repos/mzizi-dev/mzizi-api/rulesets`), keep
  branches linear (no merge commits): a REBASE queue drops them with
  MERGE_CONFLICT.
- **Branches.** Updating a branch with the base (GitHub's "Update branch") is
  fine; the squash makes `main` linear. The merge queue tests each PR against
  the latest base. Merged branches are deleted.
- **Enqueue only past the merge gate.** `--auto` adds the PR to the merge
  queue, and is how PRs land. Meet the merge gate first (complete, CI green,
  verified at runtime, `/code-review` run with findings resolved; see "Dev
  skills, progress reports and the merge gate" below), then enqueue as soon as
  it is met.
- **One issue line per PR.** Put one `Refs #n`, `Closes #n` or `No issue:`
  line in every PR body, for the "issue attached" check.
- **Releases.** A merge into `main` deploys `api.mzizi.dev`. The owner approves
  major releases only. Minor and patch releases (the `staging` → `main` release
  PR, its tag, and the sync-back into `staging`), and merges of green PRs that
  have passed review, are done by agents following the repo's playbook,
  without asking the owner (owner, 2026-11-02). A release is a `release/` branch made of `main` plus
  `staging`'s exact tree, squashed into `main`. Before cutting one,
  forward-port any commit that is only on `main` to
  `staging`, or the release-version-check gate on `main` fails.
- **Sync back after a release.** The squash commit on `main` is never in
  `staging`'s history, and `staging` cannot be reset (non-fast-forward pushes
  are blocked). After each release, open a sync PR into `staging` from a
  branch off `staging` with `origin/main` merged in, and squash it, so the two
  trees match again before more work lands. Expect `main...staging` to keep
  showing old commits as ahead and behind; compare trees, not counts.

## Honesty rules

- **No database behind the registry.** It's disk: `registry.json`,
  `content/doctrine/**` and the generated `lib/*` modules in mzizi-registry.
  Any claim that Supabase, D1 or any database is the source of truth for
  components, brand or tokens is wrong and should be deleted, not softened. D1
  exists only for the MCP server and fundi logging. Supabase is the console's.
- **"Axis", "axes" and "layer" are retired vocabulary.** The architecture is the
  DNA double helix: 8 nodes, 4 rungs, 6 strands. Those words survive only in the
  retired route names that answer 410 (`/v1/architecture/axes`,
  `/v1/architecture/frontend/{axes,layers}`, `/v1/architecture/layers/{n}`), not
  in prose.
- **The palette is 21 colour families**: minerals, heritage and experimental,
  seven each. Not five, and not seven as the whole set.
- **Canonical install form is `https://api.mzizi.dev/v1/ui/<name>`, never
  `mzizi.dev/api/v1/...`.** That host no longer serves the API at all.

## The published design system

The Mzizi design system is published on claude.ai as the Design System
artifact, <https://claude.ai/artifact/G8CCtAbZ8w717uQ3R5itCc>: voice and
content, visual foundations, the marks and component previews. Its source of
truth is the `design-system/` folder in `mzizi-dev/mzizi-registry` (arriving
with mzizi-registry#418), which the artifact is built from file for file. Edit
the folder, never the artifact page; the artifact is republished from registry
`main` after a merge that touches it.

## Release notes (hard rule)

Owner, 2026-11-04: "Every release should have release notes too with a changelog."

- **Every GitHub release carries notes built from `CHANGELOG.md`**, never GitHub's auto text:
  the entries added since the previous release (`.github/scripts/release_notes.py`) and a "Full
  changelog" compare link. That covers the minor release `main-release.yml` makes on `main` and the
  pre-release for each staging patch tag (`staging-version.yml` tags with the org workflow's
  `create-release: false`, then its `release` job writes the notes).
- **A release with no changelog content fails its job.** A minor release builds its notes
  before it pushes the tag, so a failure tags nothing. A staging patch whose merge added no
  entry (the changelog gate exempts CI, lockfiles, lint config and typos) says so in its notes.
- **Notes are set when the release is created.** `.github/scripts/publish-release.sh` makes a
  draft with the notes and publishes it once. Never `gh release edit` a published release
  (immutable releases); a re-run leaves a published release alone.
- **A release PR's body carries the same notes.** Before merging a `release/` PR into `main`,
  paste the notes it will release (the `release notes / release PR` job prints them in its run
  summary) into the PR body, so they exist before publish.
- `.github/scripts/release_notes.py`, `publish-release.sh` and their tests are identical in
  every Mzizi repository that carries them (mzizi-api, mzizi-docs, mzizi-site, mzizi-registry,
  agent-tools). Change them everywhere together.

## Track big work in GitHub issues

Any substantial build, migration, investigation or multi-step task gets a GitHub
issue in the repo that owns it — before or as work starts — so another session,
agent or person can pick it up.

- The issue holds the goal, the owner's decisions (verbatim where given), the
  plan, acceptance criteria, owner-only steps and links.
- Every PR references its issue (`Refs #n`; `Fixes #n` only when the merge
  completes it).
- Post progress, decisions and a hand-off note (what's done, what's left, branch
  names) as issue comments — at each merge and before a session or agent
  finishes.
- Work spanning repos gets a tracking issue that links the per-repo issues.
- Never put secrets, credential status or exploitable detail in issues on public
  repos.

## Dev skills, progress reports and the merge gate

Load the Mzizi **dev skills** before starting work:
`mzizi_get_skills category=dev` on the Mzizi MCP (`mcp.mzizi.dev`), or
`@nyuchi/mzizi-skills` from npm. They are `digital-hygiene` and
`progress-report`.

- **Digital hygiene.** Check free disk before starting, clone only under
  `$TMPDIR`, share build caches, and audit, then delete, your clones once the
  work merges (`digital-hygiene` skill).
- **Clone isolation.** Clone only into a directory unique to you; never touch
  another agent's.
- **Progress reports.** All dev work runs on a 10-minute progress-report loop
  (`progress-report` skill): measured bars, what changed, and a final "Needs
  you:" line. Report ticks never release a major without the owner's go-ahead.
  The owner approves major releases only. Minor and patch releases (the
  `staging` → `main` release PR, its tag, and the sync-back into `staging`),
  and merges of green PRs that have passed review, are done by agents
  following the repo's playbook, without asking the owner (owner, 2026-11-02).
- **Merge gate.** Merge only when the work is complete, CI is green, it's
  verified at runtime, and `/code-review` has run with findings resolved.
