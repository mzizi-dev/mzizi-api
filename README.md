# Mzizi API

> `api.mzizi.dev`: the Mzizi registry API as a **Rust (workers-rs) Cloudflare Worker**, served from registry data bundled at build time. No origin, no database, no Supabase. The TypeScript (Hono) Worker it replaced is kept for rollback.

[![CI](https://github.com/mzizi-dev/mzizi-api/actions/workflows/ci.yml/badge.svg)](https://github.com/mzizi-dev/mzizi-api/actions/workflows/ci.yml)
[![Lint](https://github.com/mzizi-dev/mzizi-api/actions/workflows/lint.yml/badge.svg)](https://github.com/mzizi-dev/mzizi-api/actions/workflows/lint.yml)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://www.apache.org/licenses/LICENSE-2.0)
![Hono](https://img.shields.io/badge/Hono-4-E36002?style=flat-square&logo=hono&logoColor=white)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?style=flat-square&logo=cloudflare&logoColor=white)

**Repository:** `mzizi-dev/mzizi-api` (formerly `mzizi-api-gateway`) | **Package and Worker:** `mzizi-api-gateway` (private) | **Live API:** [api.mzizi.dev](https://api.mzizi.dev/v1/health) | **Docs:** [docs.mzizi.dev](https://docs.mzizi.dev)

---

**The rename.** The repository is `mzizi-dev/mzizi-api`, formerly `mzizi-api-gateway`.
The Worker name in `wrangler.jsonc`, the package name and the `X-Mzizi-Source` header still
say `mzizi-api-gateway`. Changing them changes the deployed Worker's name and the header that
readers use to find the registry commit, so it is a separate decision and is not part of the
repository rename. The owner has renamed the repository, and GitHub redirects the old
name.

## Owner decision (2026-09-28)

**The API Worker for `api.mzizi.dev` is Hono, running its own API. Nothing
touches Supabase except the Mzizi console.**

That replaces this repository's earlier "pure-Rust `workers-rs`" position, for
this repository. The Rust proxy that stood here (a strangler fig forwarding to
the registry's Next.js handlers) is retired. This Worker implements the whole
public `/v1` API itself, from files.

**Update, owner decision 2026-11-17: Mzizi is Rust-first** (mzizi-api#156). The
runtime is ported to Rust (`workers-rs`), serving the same bundled data:
`crates/mzizi-api-worker` is the Worker and `crates/mzizi-api-types` holds a
serde type for every response body, for mzizi-cli and other clients. **The Rust
Worker serves `api.mzizi.dev` from 2026-11-17** (see [Cutover](#cutover)). The
TypeScript Worker stays in the repository (`wrangler.ts.jsonc`) for rollback and
parity.

## Status

**Live on `api.mzizi.dev` since 2026-09-29, the Rust Worker since 2026-11-17.**

The owner moved the custom domain from the `mzizi-registry` Worker (the
registry's Next.js app on OpenNext) to this Worker on 2026-09-29, and
`wrangler.jsonc` declares it, so every production deploy keeps it. On
2026-11-17 the owner approved the cutover: `wrangler.jsonc` now builds and runs
the Rust Worker (`crates/mzizi-api-worker`) on the same name, account and route.
See [Cutover](#cutover) for both steps, and [Rollback](#rollback) for undoing a
bad deploy.

You can tell which Worker answered: every response carries
`X-Mzizi-Source: mzizi-api-gateway; registry=<commit>`. The Rust Worker serves
the same headers, the same bytes and the same `X-Mzizi-Source` as the
TypeScript one (parity below).

## What it serves

The same contract `api.mzizi.dev` serves today: the same paths, methods, query
parameters, status codes, response bodies, CORS headers and cache headers. Both
base paths answer: `/v1/...` (canonical) and `/api/v1/...`.

| Route                                                                                                                                      | Data                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| `GET /v1` · `/api/v1`                                                                                                                      | Discovery document                                                                    |
| `GET /v1/health`                                                                                                                           | This Worker's liveness                                                                |
| `GET /v1/ui` (`node`, `owner`, `collection`, `type`, `limit`, `offset`)                                                                    | `registry.json` joined to the files on disk                                           |
| `GET /v1/ui/{name}`: the shadcn install endpoint                                                                                           | Item plus its source file                                                             |
| `GET /v1/ui/{name}/docs`                                                                                                                   | The item's `meta` block in `registry.json`                                            |
| `GET /v1/rs/{name}`                                                                                                                        | The Rust (`.rs`) source, where one exists                                             |
| `GET /v1/astro`                                                                                                                            | Every name with an Astro implementation                                               |
| `GET /v1/astro/{name}`                                                                                                                     | The pure `.astro` (or framework-free `.ts`) document `mz add --target astro` installs |
| `GET /v1/search` (`q`, `node`, `family`, `category`; `layer` is a deprecated alias of `node`)                                              | `registry.json`                                                                       |
| `GET /v1/brand`                                                                                                                            | `lib/tokens`: 21 colour families, and the rest                                        |
| `GET /v1/brand/marks/{brand}-{theme}.png`                                                                                                  | The pictures of `app-brand-mark`                                                      |
| `GET /v1/architecture` · `/v1/architecture/nodes/{n}`                                                                                      | The DNA double helix: 8 nodes, 4 rungs, 6 strands                                     |
| `GET /v1/data-layer` · `/ecosystem` · `/pipeline` · `/sovereignty` · `/ubuntu/pillars` · `/ubuntu/principles` · `/engineering-constraints` | `content/doctrine/**`                                                                 |
| `GET /v1/ai/instructions` · `/v1/ai/instructions/{name}`                                                                                   | `content/doctrine/**`                                                                 |
| `GET /v1/changelog` · `/v1/changelog/{version}`                                                                                            | `lib/changelog.generated.ts`                                                          |
| `GET /v1/skills` · `/v1/skills/summary` · `/v1/skills/{name}`                                                                              | `lib/skills.generated.ts`                                                             |
| `GET /v1/samples` · `/v1/samples/{type}`                                                                                                   | `lib/samples/data.ts`                                                                 |
| `GET /v1/stats`                                                                                                                            | Zeroed usage figures plus real per-node counts                                        |
| `GET /openapi` · `/api/openapi`                                                                                                            | `lib/openapi.generated.ts`                                                            |
| `GET /.well-known/security.txt`                                                                                                            | Contact `security@nyuchi.com`                                                         |

Also answered, as they are today:

- **`308` for renamed components.** `nyuchi-*` → `mzizi-*` on `/v1/ui`,
  `/v1/rs` (and their `/api` forms), keeping the sub-path and query. The map is
  the registry's `lib/component-renames.json`.
- **`410 Gone`** for retired routes: `/v1/docs`, `/v1/docs/{slug}`,
  `/v1/architecture/axes`, `/v1/architecture/frontend/{axes,layers}`,
  `/v1/architecture/layers/{n}`.
- **`503`** for `/v1/ui/{name}/versions`, whose body says why: version history
  is console-owned data, and this API has no database. See
  [Not served from files](#not-served-from-files).
- `308 /mcp` → `https://mcp.mzizi.dev/mcp`, and a `308` that strips a trailing
  slash.
- **Read-only.** A path with a `GET` handler answers `OPTIONS` with `204` and
  `Allow: GET, HEAD, OPTIONS`, and every other method with an empty `405`.

The differences from the registry Worker this replaced were all on purpose, and
were listed in `EXPECTED` in [`scripts/parity.mjs`](scripts/parity.mjs) at the
cutover (mzizi-api-gateway#13 and before). Since then the baseline is
api.mzizi.dev itself, so `EXPECTED` lists only what the current pin move
changes. The cutover differences were:

- The bare `/v1` serves the discovery document (the registry Worker answered it
  with the website's HTML 404).
- An unknown path gets a small JSON 404 instead of that 93 KB HTML page.
- `security.txt` has its new contact.
- `/v1/ui/{name}/docs`, `/v1/search` and `/v1/ai/instructions/{name}` serve
  their data from files, where the registry Worker answered
  `503 {"error":"Database not configured"}`. See
  [File-backed routes](#file-backed-routes).
- `/v1/ui/{name}/versions` is still `503`, with a body that gives the real
  reason instead of `Database not configured`.

## Data

**There is no database behind the registry.** Components, doctrine, brand,
changelog, skills and samples are files in
[`mzizi-dev/mzizi-registry`](https://github.com/mzizi-dev/mzizi-registry), and
that's where this Worker reads them. It reads them at build time, not at request
time.

`npm run build:data` ([`scripts/build-data.mjs`](scripts/build-data.mjs)):

1. Checks out `mzizi-registry` at the commit pinned in
   [`scripts/registry-ref.json`](scripts/registry-ref.json) (shallow, cached
   under `.registry/`).
2. Bundles [`scripts/extract.ts`](scripts/extract.ts) against that checkout with
   esbuild. The extractor calls **the registry's own readers**: `lib/registry`,
   `lib/registry-source`, `lib/db` (file-only since the registry dropped
   Supabase), `lib/doctrine`, and the generated changelog, skills, tokens,
   samples and OpenAPI modules. So the shapes are the ones the registry serves,
   not a reimplementation. `@supabase/supabase-js` stays replaced by a stub that
   throws, so a reader that ever reached for a database again would fail the
   build.
3. Writes `src/data/*.json` (gitignored). The Worker imports it as JSON modules.

Wrangler runs this as its custom build (`build.command` in `wrangler.jsonc`), so
`wrangler dev`, `wrangler deploy` and Workers Builds all build the same bundle
from the same pin.

**Size:** 4.6 MB raw, **~961 KiB gzipped**, under the 3 MiB Workers limit with
room to spare. So the data is bundled into the Worker. R2 would add a network
hop and a second deploy artefact for no benefit at this size. Revisit it only if
`wrangler deploy --dry-run` approaches the limit.

### File-backed routes

Three routes used to answer `503 {"error":"Database not configured"}` even though
their data was in files: the registry handlers gated them on Supabase
credentials that were never set on the registry Worker. This Worker started
serving them from files at the cutover, porting the handlers from
[`0b1819e`](https://github.com/mzizi-dev/mzizi-registry/tree/0b1819e10dd34c7acb24a990b5434708d56c78ec/app/api/v1).
The registry's own handlers now serve them from files too
([mzizi-registry#373](https://github.com/mzizi-dev/mzizi-registry/pull/373)),
so this Worker ports the handlers at the pin:

| Route                        | Reader (mzizi-registry `lib/db`)                                                | Answer                                                                                                                                                                    |
| ---------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/ui/{name}/docs`         | `getComponentWithDocs`: the docs row and demo flag from the item's `meta` block | `name`, `description`, `node`, `nodeLabel`, `owner`, `collection`, `docs`, `demo`; `404` for an unknown name                                                              |
| `/v1/search`                 | `searchComponents`, then `node`, `family` and `categories` filters              | `{ data, meta: { total, query, node, category } }`, each hit `name`, `type`, `title`, `description`, `categories`, `node`, `nodeLabel`, `family`; `400` with no parameter |
| `/v1/ai/instructions/{name}` | `getAiInstruction`, then `getAiInstructionByTarget`                             | The whole doctrine row, by name or by target; `404` for neither                                                                                                           |

`build-data` stores what the first and third need (`src/data/component-docs.json`,
`src/data/ai-instruction-index.json`). Search is computed per request, so it runs
[`src/search.ts`](src/search.ts) over `components.json`, which is the output of
`readComponents()`. The per-route projections for docs, AI instructions, the
versions `503`, the discovery document and `/v1/rs/{name}` are in
[`src/projections.ts`](src/projections.ts).

**Both are checked against the registry's route handlers at build time.**
The registry removed its Next.js app, and with it `app/api/v1/**/route.ts`, in
[mzizi-registry#389](https://github.com/mzizi-dev/mzizi-registry/pull/389), so
the six handlers this check needs are ported from its last commit with them,
[`270af9f`](https://github.com/mzizi-dev/mzizi-registry/tree/270af9fbbded5dcca3fad4dcbc09ee3b7e307c7d/app/api/v1),
into [`scripts/registry-handlers/`](scripts/registry-handlers/), unchanged but
for formatting. They still call the pinned registry's own `lib/` readers.
`scripts/extract.ts` runs them in-process, with `next/server` replaced by
[`scripts/next-server-stub.mjs`](scripts/next-server-stub.mjs) (just
`NextResponse.json`). It compares their answers with this Worker's: search on
about 1,300 queries (status, body and the `Deprecation` header), docs for every
component and for unknown names, every AI instruction key, the versions `503`,
the discovery document, and `/v1/rs/{name}` for every component (the `.rs`
source, its path and the crate that compiles it) and for unknown names. A
disagreement fails the build.

**Search filters on `node` and `categories`,** combined (AND), as the registry
handler does since mzizi-registry#373. `?layer=` still works as a **deprecated
alias of `?node=`**: the answer carries `meta.deprecation` and a
`Deprecation: true` header, and `node` wins when both are given. Before that
the handler filtered on `layer` and `category`, the retired database row's
field names, so those filters matched nothing and a hit had only `name` and
`description`.

**The discovery document says what serves it.** Its `data` block is
`{ source: "files", repository, components }`, with the live count, and its
description names Mzizi as the operator of the registry and this API, and the
Bundu Foundation as the project's home. It used to carry
`database: { status: "not_configured", components: 0 }`.

### Not served from files

Genuinely dynamic data belongs to the Mzizi console, the one place that talks
to Supabase. This Worker doesn't implement it:

| Data                                                 | Where it lives                              | What this Worker does                                                   |
| ---------------------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------- |
| Component version history (`component_versions`)     | The console's Supabase, written by releases | `/v1/ui/{name}/versions` → `503`, saying so                             |
| Usage telemetry (`usage_events`)                     | Supabase, written by request tracking       | `/v1/stats` reports zeroed totals, as today; per-node counts are real   |
| Fundi issues, self-healing log, observability, chaos | Supabase                                    | `/api/health/{name}`, `/api/chaos/{name}` not served (both `503` today) |
| Accounts, users, keys, anything per-user             | The console                                 | Not part of this API                                                    |

`/v1/ui/{name}/versions` keeps its `503` status and headers. Its body now reads:

```json
{
  "error": "Version history is not served by this API",
  "message": "Component version history is machine-written data owned by the Mzizi console (app.mzizi.dev), not part of the registry's files. api.mzizi.dev serves those files and has no database. Release history is at https://api.mzizi.dev/v1/changelog."
}
```

### Moving the registry pin

The pin is deliberate: a registry change reaches `api.mzizi.dev` only through a
commit to this repository that CI has checked. **Owner decision, 2026-11-04:**
no bot moves it. The pin (`ref` in `scripts/registry-ref.json`) is moved by
hand, in a pull request into `staging`:

1. Set `ref` to the mzizi-registry commit to serve.
2. Run `npm run build:data`, `npm run typecheck`, `npm run check` and
   `npm test`, then `npm run parity` against production.
3. Record each intended difference in `EXPECTED` in `scripts/parity.mjs`, with
   its reason, and paste the parity summary into the pull request.

The pin reaches production with the owner's next release pull request, from
`staging` to `main`. [CONTRIBUTING.md](CONTRIBUTING.md), "Moving the registry
pin", has the detail.

## Mzizi Roots: Rust components first

**Direction, not shipped.** Mzizi's own branded components are being converted
to Rust as **Mzizi Roots**: UI and server components built for the agentic web.
React/TSX components keep working, but they're deprioritised: they aren't the
lead and aren't where new work goes. Where a Rust implementation exists, it
comes first.

What that means for this API:

- **Today**, `/v1/rs/{name}` serves the Rust source for every item
  that has one (55 at the current pin), and `/v1/ui/{name}` serves the React
  source that the shadcn CLI installs. Both come from the same pinned registry
  files. Neither changes in this repository before the registry changes.
- **`crate` on `/v1/rs/{name}`** names the crate that compiles the component,
  read from the registry's `mzizi-rs/crate-for-node.json` at build time:
  `mzizi-ui` for the N2 primitives, `mzizi-brand` for the N3 brand components
  (Roots batch 1, mzizi-registry#372), `mzizi-shell`, `mzizi-assurance`,
  `mzizi-fundi`, `mzizi-docs`, `mzizi-discovery` and `mzizi-tokens` for the
  rest. It also carries `git`, the install that resolves before and after a
  crates.io release. `scripts/extract.ts` checks every `/v1/rs/{name}` answer
  against the registry's last handler for it (`scripts/registry-handlers/rs.ts`,
  ported from 270af9f).
- **Renderer (decided, not built here).** Mzizi components are built in-house, not borrowed from
  another framework (owner, 2026-11-04: Dioxus is out, across every Mzizi repository,
  [mzizi-registry#635](https://github.com/mzizi-dev/mzizi-registry/issues/635)). This API names no
  Rust rendering target: the `/v1/rs/{name}` envelope carries no `target` field, only the `crate`
  and the source. What replaces the old renderer is the registry's decision to make.
- **The direction** is for Rust to be the first answer: Roots components listed
  and described ahead of their React counterparts, and new component endpoints
  designed around the Rust implementation. The registry has had no route
  handlers since mzizi-registry#389, so such a change lands here, with a
  CHANGELOG entry and parity recording the difference.
- **The design** is the
  [Roots RFC](https://github.com/mzizi-dev/mzizi-registry/blob/main/docs/roots/RFC-roots.md)
  in mzizi-registry (status: proposed). Roots-specific routes follow it, and
  land in the registry first; don't build them here ahead of it.

## Developing

```bash
npm ci
npm run build:data     # clone the pinned registry ref, generate src/data/
npm run dev            # wrangler dev (the Rust Worker, wrangler.jsonc) on http://localhost:8787
npm test               # offline route tests (vitest)
npm run typecheck
npm run parity         # live api.mzizi.dev vs the local Worker
```

`REGISTRY_DIR=/path/to/mzizi-registry` reuses an existing checkout, but it must
be at the pinned commit.

The Rust Worker (mzizi-api#156) is the production build. It builds from the same
`src/data/` through `scripts/build-rust.sh`, which installs the toolchain it needs
when the machine has none, and `rust-toolchain.toml` pins the compiler:

```bash
npx wrangler dev --port 8789                        # the Rust Worker (wrangler.jsonc)
npx wrangler dev -c wrangler.rust.jsonc --port 8788 # the same build, side by side
cargo test                                          # the router, natively
npx wrangler dev -c wrangler.ts.jsonc --port 8787   # the TypeScript Worker (rollback)
node scripts/parity.mjs --baseline http://localhost:8787 --candidate http://localhost:8788
```

## Parity

[`scripts/parity.mjs`](scripts/parity.mjs) is the acceptance test. It sends
read-only requests to a baseline and a candidate: every route, **every
component slug** on `/v1/ui/{name}` and `/v1/rs/{name}`, the renamed names, the
query filters, the error paths, the `/api/v1` spellings and the method handling.
It diffs status, `Location`, content type, the CORS, cache and security headers,
and the body (JSON deep-equal). The only values it normalises are the health
timestamp and `security.txt`'s `Expires`. Intentional differences are listed in
the script with their reasons. Anything else fails the run.

```bash
node scripts/parity.mjs --baseline https://api.mzizi.dev --candidate http://localhost:8787
```

The **Parity** GitHub workflow does the same, with the report as the job
summary. It runs by hand against any two URLs, and against production on every
pull request into `main` that changes `scripts/registry-ref.json`,
`scripts/parity.mjs`, `scripts/parity-body.mjs` or `parity.yml`. There it passes
`--strict` unless the pull request edits `scripts/parity.mjs`: `--strict`
ignores `EXPECTED`, so every difference counts as unexplained (see
[Moving the registry pin](#moving-the-registry-pin)).

## Cutover

**Rust Worker, 2026-11-17 (mzizi-api#156).** Owner approval, 2026-11-17. The
production build became the Rust Worker: `wrangler.jsonc` has `main`
`crates/mzizi-api-worker/build/index.js` and the build `bash scripts/build-rust.sh`.
Name, account, route, `workers_dev`, observability and compatibility date are
unchanged. The TypeScript Worker is `wrangler.ts.jsonc`.

Parity before the switch, strict (`--strict`): 1645 requests, 1645 identical, 0
unexplained, for the Rust Worker under `wrangler dev` against `https://api.mzizi.dev`,
run twice on 2026-11-17. The owner's edge-preview runs of the deployed Rust preview
against production were also 1645/1645, twice. The switch itself is the deploy of
the merge to `main`. After it, confirm `https://api.mzizi.dev/v1/health` and
`X-Mzizi-Source` on a response, and run the Parity workflow by hand with baseline
`https://api.mzizi.dev` and the Rust Worker's workers.dev URL.

**Domain move, 2026-09-29.** Parity before the move, against the deployed Worker on
`workers.dev`: 1359 requests, 0 unexplained differences. The steps are kept
here as the record.

1. **Deploy.** Merge to `main`. Workers Builds builds and deploys this Worker
   to `workers.dev` (see the Workers Builds settings in the pull request that
   introduced this README).
2. **Verify on workers.dev.** Run the Parity workflow with baseline
   `https://api.mzizi.dev` and candidate
   `https://mzizi-api-gateway.nyuchi.workers.dev`. Expect **0 unexplained
   differences**.
3. **Move the domain.** In the Cloudflare dashboard: _Workers & Pages →
   `mzizi-registry` → Settings → Domains & Routes_, remove `api.mzizi.dev`. Then
   _`mzizi-api-gateway` → Settings → Domains & Routes → Add → Custom domain_,
   add `api.mzizi.dev`. Then declare it in `wrangler.jsonc` (done), so the
   next deploy keeps it.
4. **Re-run parity** with baseline `https://mzizi-registry.nyuchi.workers.dev`
   and candidate `https://api.mzizi.dev`, and check that `X-Mzizi-Source` is
   present on `https://api.mzizi.dev/v1/health`.
5. **Roll back** to the registry Worker: no longer possible. It served the
   registry's Next.js app, which mzizi-registry removed on 2026-10-02, and the
   Worker is being deleted. See [Rollback](#rollback).

### Rollback

To return `api.mzizi.dev` to the TypeScript Worker, which is still in the
repository, revert the cutover pull request in `main`. The merge redeploys the
TypeScript Worker, because `wrangler.jsonc` then names `src/index.ts` again. To do
it faster, redeploy that config directly: `npx wrangler deploy -c wrangler.ts.jsonc`
(it declares the same name, account and route), then revert on `main` so the next
deploy does not bring the Rust Worker back. To undo a bad deploy of either Worker
without a new build, use `wrangler rollback`, or _Workers & Pages →
`mzizi-api-gateway` → Deployments_ in the Cloudflare dashboard, then revert on
`main` as above.

There is no path back to the registry Worker that served `api.mzizi.dev` before
2026-09-29: that move cannot be reversed (see [Cutover](#cutover)).

## The four API gateways

The Bundu ecosystem has four API gateways. Each has its own repository and host. This
repository is the first one, the registry API.

| Gateway                                                        | Repository                                                            | Host                                   | Today                      | Decided, not built                                                         |
| -------------------------------------------------------------- | --------------------------------------------------------------------- | -------------------------------------- | -------------------------- | -------------------------------------------------------------------------- |
| Mzizi API (this repository; the registry API, public and free) | `mzizi-dev/mzizi-api` (formerly `mzizi-api-gateway`)                  | `api.mzizi.dev`                        | A Hono (TypeScript) Worker | Stays a Hono Worker for now                                                |
| Nyuchi API (B2B, scoped `nyk_` keys)                           | `nyuchi/nyuchi-api` (formerly `nyuchi/api-gateway`, private)          | `api.nyuchi.com`                       | FastAPI on Fly             | Built in Rust, including its async-writes data gateway                     |
| Mukoko API (consumer app surfaces)                             | `mukoko-dev/mukoko-api` (private, unchanged)                          | `api.mukoko.com` (no DNS yet)          | Being built on Workers     | Built in Rust                                                              |
| Nyuchi Servers API (internal only)                             | `nyuchi/nyuchi-servers-api` (formerly `nyuchi/data-gateway`, private) | `api.nyuchiservers.com` (no public IP) | Not built                  | Built in Rust; internal-only Fly origin behind a private Cloudflare Tunnel |

These are decisions, not shipped code. Decided, not built: the Nyuchi API (including its async-writes data gateway), the Nyuchi Servers API and the Mukoko API are built in Rust; the Mzizi API stays a Hono Worker for now. Only the Mzizi API is built, and it is the only
one this repository describes.

**Build targets (decided, not built).** The Mzizi build-out covers Cloudflare Workers,
containers (a standard OCI image, built with Docker by default and run by any OCI runtime, such
as on Fly machines) and bare metal (a native Linux binary). The language's RFC-0016
(`mzizi-dev/mzizi#123`) designs them; the owner approved it as design only on 2026-10-21, and
every build wave waits for the Phase 0 gate. This repository is a Cloudflare Worker today, and no
decision moves the Mzizi API to another target.

**Fly regions (decided, not built).** Stateless gateway origins are decided to run in `jnb`
(Johannesburg), `cdg` (Paris, with `mad` Madrid second) and `sin` (Singapore). The intended
coverage is a routing rationale: `jnb` for Southern and East Africa, `cdg` for North and West
Africa and Europe, and `sin` for Asia-Pacific. Stateful data services stay primary in `jnb`
until a replication design exists. No latency figures are claimed for any region.

## Related repositories

| Repository                                                                           | What it is                                     | Address                                |
| ------------------------------------------------------------------------------------ | ---------------------------------------------- | -------------------------------------- |
| [`mzizi`](https://github.com/mzizi-dev/mzizi)                                        | The language: Rust compiler research, Phase 0  | —                                      |
| [`mzizi-registry`](https://github.com/mzizi-dev/mzizi-registry)                      | The component registry, brand and architecture | [mzizi.dev](https://mzizi.dev)         |
| [`mzizi-console`](https://github.com/mzizi-dev/mzizi-console)                        | The console, run under Nyuchi; reads this API  | [app.mzizi.dev](https://app.mzizi.dev) |
| [`mzizi-site`](https://github.com/mzizi-dev/mzizi-site)                              | Mzizi's front door                             | [mzizi.dev](https://mzizi.dev)         |
| [`mzizi-api`](https://github.com/mzizi-dev/mzizi-api) (formerly `mzizi-api-gateway`) | This repository                                | [api.mzizi.dev](https://api.mzizi.dev) |

## Contributing

[`CONTRIBUTING.md`](CONTRIBUTING.md) covers changing a route, bumping the
registry pin, and the `wrangler.jsonc` rules that only fail on production.
[`AGENTS.md`](AGENTS.md) has the same in agent-facing form, plus the merge
convention.

[`SECURITY.md`](SECURITY.md) · [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md)

## Licence

Licensed under the [Apache License 2.0](LICENSE).

Mzizi is an independent open-architecture project that owns, operates and
develops its framework, design system, registry, docs and this API. The
Mzizi console and everything revenue-generating are run under **Nyuchi**.
