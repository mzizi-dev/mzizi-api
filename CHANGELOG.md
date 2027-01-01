# Changelog

All notable changes to `mzizi-api-gateway`, the Worker that serves
[api.mzizi.dev](https://api.mzizi.dev/v1/health), are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
The Worker deploys on every merge to `main` and publishes no versioned
releases, so sections are dated by the day the change merged (UTC), newest
first. Within a section, entries sit under Added, Changed, Deprecated, Removed,
Fixed or Security, and a breaking change is marked **Breaking**.

**The rule (owner, 2026-09-30):** every pull request that changes behaviour, an
API response, a dependency, a default, the registry pin or a documented fact
adds an entry under `## [Unreleased]` in the same pull request. The

`changelog / entry required` check fails a pull request that doesn't. It
passes without an entry for a pull request labelled `no-changelog` (pure CI,
lint or typo changes), for one authored by `dependabot[bot]`, and for one
that touches only `.github/`, lockfiles or lint config. When a dated section
is cut, the Unreleased entries move under it.

To see which registry commit production is serving, read the
`X-Mzizi-Source` header on any response.

## [Unreleased]

### Added — a set answers on `/v1/ui`, and a React part's pictures come with it (2027-01-01)

Closes #228. Refs mzizi-dev/mzizi-registry#976.

- **A set answers.** A registry item filed under `sets` has parts and no file (`mz add profile`). `GET /v1/ui/{name}` answers it with its `registryDependencies`, where it said "No source code available". The registry pinned here has no sets yet.
- **Pictures.** `GET /v1/ui/app-brand-mark` carries the ten images its source imports, in base64 with a `target` of `components/ui/assets/`, as `/v1/astro/app-brand-mark` does. Without them an installed header or footer did not build.

### Changed — the API serves registry 4.87.0 (2027-01-01)

Refs mzizi-dev/mzizi-registry#956.

- **Fixed:** `currency-input`, `send-money-flow` and `split-bill` keep the cents. In the code the API served before, typing 12.50 gave 1250.
- **Added:** seven components, 741 in all: `map-zoom`, `map-parts`, `mzizi-map-sheet`, `mzizi-timeline-scrubber`, `mzizi-error-page`, `mzizi-connection-notice` and `mzizi-status-words`. `/v1/rs/mzizi-chat-message` has a Rust build.
- **Changed:** the task parts, the map parts, the tokens and `/v1/changelog` (4.86.0 and 4.87.0).

### Security — `serde_json` and `url` move past known flaws (2026-12-29)

Refs #72.

- **Fixed:** `serde_json` is 1.0.157 (was 1.0.154) and `url` is 2.5.9 (was 2.5.8). In the old versions, input built for the purpose could overflow the stack and end the request ([RUSTSEC-2026-0650](https://rustsec.org/advisories/RUSTSEC-2026-0650), [RUSTSEC-2026-0592](https://rustsec.org/advisories/RUSTSEC-2026-0592)); [RUSTSEC-2026-0649](https://rustsec.org/advisories/RUSTSEC-2026-0649) and [RUSTSEC-2026-0659](https://rustsec.org/advisories/RUSTSEC-2026-0659) are cleared too. `cargo audit` reports no vulnerability. No answer changes.
- **Fixed:** `ws`, which `wrangler` brings in for development, is 8.23.4, past four high advisories (mzizi-dev/mzizi-registry#967).
- **Added:** a pull request can no longer add a package with a known high or critical flaw (`dependencies / new dependencies`), and security checks at commit time: `.pre-commit-config.yaml` calls the hooks that all Mzizi repos share. `pre-commit install` turns them on in a clone. They stop a secret or a new Semgrep finding before it is committed.

### Fixed — verify the complete brand stylesheet (#80)

The gateway checks the registry renderer’s complete, canonically formatted stylesheet and rejects duplicate family names before deriving the text pairs. The current /v1/brand response is unchanged.

### Changed — the API serves registry 4.85.0 (2026-12-29)

Refs mzizi-dev/mzizi-registry#943 and mzizi-dev/mzizi-registry#948. In dark, a card is `#1E1D1A`, a menu and a quiet button are `#2E2C29`, and a border is `#393734`, in `/v1/brand` and in every token file. The phone page edge, `--space-page-x`, is 21px (it was 17px), and `site-mineral-strip` makes 6px of room for itself. There are still 734 components.

### Added — `GET /v1/brand/marks/{brand}-{theme}.png` (2026-12-29)

Refs mzizi-dev/mzizi-registry#903. Each brand's mark as a picture file, such as `mukoko-light.png`, for a place that needs an address: an email, a store page, a sign-in screen. The brands are `nyuchi`, `mukoko`, `kweli`, `bundu` and `bundu-family`; `light` is for a light background. The pictures are the ones that `app-brand-mark` draws, and any other name answers 404.

### Changed — the registry pin moves to v4.84.0 (2026-12-29)

Refs mzizi-dev/mzizi-registry#945. Two components more: `mzizi-icon-picker` and `mzizi-copy-button`. `app-shell` with `drawer="slide"` opens and closes from one button and a swipe, and `app-form-field` takes a group of checkboxes. `/openapi` lists the brand marks.

### Added — `GET /v1/engineering-constraints` (2026-12-29)

Refs #161. The seven engineering constraints, in order, from the registry's doctrine: `name`, `title`, `description`, `principles`, `expression` (how it is met), `check` (how it is checked), `source`, `version`, `doctrineVersion` and `sortOrder`. The same shape as `/v1/ubuntu/principles`. `/v1` lists it. The agent server already answers it, as `get_doctrine` with `topic: engineering-constraints`.

### Changed — registry pin moves to v4.83.0 (2026-12-29)

`scripts/registry-ref.json` pins mzizi-registry `35e656d` (v4.83.0, mzizi-registry#941; was `c46bc9f`, v4.82.0). A caller sees `linkAs` in the source of `mzizi-header`, `mzizi-sidebar` and `mzizi-bottom-nav`, `locked` in `mzizi-sidebar`, a corrected `mzizi-message-bubble`, `mzizi-conversation-row` and `mzizi-settings-page`, descriptions of the N5 items that name the crate `mzizi-resilience`, and `/v1/changelog` lists 4.83.0. Still 732 components.

### Changed — registry pin moves to v4.82.0 (2026-12-29)

`scripts/registry-ref.json` pins mzizi-registry `c46bc9f` (v4.82.0, mzizi-registry#937; was `71c8e52`, v4.81.0). A caller sees one new component, `app-notice` (one thing a person still has to do, at the top of an app), and `/v1/changelog` lists 4.82.0. 732 components (was 731).

### Changed — registry pin moves to v4.81.0 (2026-12-29)

`scripts/registry-ref.json` pins mzizi-registry `71c8e52` (v4.81.0, mzizi-registry#936; was `60f82eb`, v4.80.0). A caller sees four new components for a pay page, `payment-method-picker`, `payment-status`, `payment-receipt` and the `payment-parts` they share; `order-summary` rebuilt as one of them, with an Astro and a Rust build; `money` and `app-money` with their first Rust builds, and a currency's minor unit from ISO 4217; and `/v1/changelog` lists 4.81.0. 731 components (was 727).

### Changed — registry pin moves to v4.80.0 (2026-12-29)

`scripts/registry-ref.json` pins mzizi-registry `60f82eb` (v4.80.0, mzizi-registry#931; was `e1e8317`, v4.79.0). A caller sees two new components, `mzizi-plugin-item` (one plugin with its state in words and one button) and `mzizi-plugin-state`; `markdown-parse` reads a very long line in linear time; and `/v1/changelog` lists 4.80.0. 727 components (was 725).

### Changed — registry pin moves to v4.79.0 (2026-12-29)

`scripts/registry-ref.json` pins mzizi-registry `e1e8317` (v4.79.0, mzizi-registry#930; was `40e73a1`, v4.73.0). A caller sees thirteen new components, the shared parts of a workspace and a chat (among them the task item and column, side panel, action menu, search field, chat message, message box and pick list) and the sidebar with counts and locked places; project icons in `site-icons` and `mzizi-icons`; words in a colour drawn in its text shade, readable in light and dark; and `/v1/changelog` lists 4.74.0 to 4.79.0. 725 components (was 712).

### Changed — registry pin moves to v4.73.0 (2026-12-29)

`scripts/registry-ref.json` pins mzizi-registry `40e73a1` (v4.73.0, mzizi-registry#924; was `d40183f`, v4.72.0). A caller sees: 263 components whose `registryDependencies` now name every component they import, so installing one of them alone compiles; `theme-toggle` as a component of its own; corrections to the fields and small controls; a limit on very large tables in `markdown-parse`; and `/v1/changelog` lists 4.73.0. 712 components (was 711).

### Changed — registry pin moves to v4.72.0 (2026-12-28)

`scripts/registry-ref.json` pins mzizi-registry `d40183f` (v4.72.0, mzizi-registry#923; was `6d8d4c1`, v4.71.0). A caller sees: twelve more icons in `site-icons` and `mzizi-icons`; `mzizi-footer` as the one footer of every Mukoko app, with the list of apps that `app-switcher` shows; `mzizi-update-prompt` naming the running and the ready release; `mzizi-registration-card` and `mzizi-rsvp-button` with prices in the event's own currency; and `/v1/changelog` lists 4.72.0. Still 711 components. **Breaking:** `MziziFooter` requires `appName` and loses `companyName`, `showMineralStrip` and its built-in link columns.

### Changed — registry pin moves to v4.71.0 (2026-12-27)

`scripts/registry-ref.json` pins mzizi-registry `6d8d4c1` (v4.71.0, mzizi-registry#908; was `0b83772`, v4.69.0), so it brings v4.70.0 too. A caller sees: `discover-card` puts its facts beside a square picture; on a phone, `card-deck` has its two buttons on the picture and a swipe can start on one; `mzizi-bottom-nav` holds up to five places in its pill, and one with `aside` stands outside it; `mzizi-header` draws plain icons on one capsule and takes a product's own mark; and `/v1/changelog` lists 4.70.0 and 4.71.0. Still 711 components. **Breaking (Rust):** `BottomNavItem` gains `aside`, so an item that lists every field must end in `..BottomNavItem::default()`.

### Changed — registry pin moves to v4.69.0 (2026-12-26)

`scripts/registry-ref.json` pins mzizi-registry `0b83772` (v4.69.0, mzizi-registry#900; was `2e7ba20`, v4.68.0). A caller sees: 711 components, with `card-deck` new; `discover-card` takes a photo's credit, facts with an icon and `mediaPosition`, so it can be a city's or a place's card; `markdown-parse` and `markdown-renderer` read strikethrough and bare web addresses; and `/v1/changelog` lists 4.69.0.

### Changed — registry pin moves to v4.68.0 (2026-12-26)

`scripts/registry-ref.json` pins mzizi-registry `2e7ba20` (v4.68.0, mzizi-registry#896; was `c929ad3`, v4.67.0). A caller sees: `/v1/changelog` lists 4.68.0, which gives the Profile and Settings pages and the update prompt the room the Bundu floor asks for. No component, count or skill changes.

### Changed — registry pin moves to v4.67.0 (2026-12-26)

`scripts/registry-ref.json` pins mzizi-registry `c929ad3` (v4.67.0, mzizi-registry#895; was `a4cc8f8`, v4.65.0). A caller sees: `/v1/skills` serves `@nyuchi/mzizi-skills` 0.33.0, from 0.32.0; `mzizi-bottom-nav`'s Astro build takes each item's own `current`, and its React build shows the round button's disc on the current page; `/v1/changelog` lists 4.66.0 and 4.67.0. The counts do not change, and no component is removed.

### Changed — registry pin moves to v4.65.0 (2026-12-25)

`scripts/registry-ref.json` pins mzizi-registry `a4cc8f8` (v4.65.0, mzizi-registry#891; was `4145e8e`, v4.62.0). A caller sees: 710 components, with `app-account-panel`, `app-tab-nav`, `mzizi-settings-group` and `mzizi-settings-row` new; `mzizi-bottom-nav` with four places in its pill and a fifth beside it, and its Rust build with icons; Astro builds of `mzizi-header`, `mzizi-bottom-nav`, `mzizi-update-prompt` and the profile card, tabs and page; the `app-*` buttons and fields as pills; the crates are 0.20.0; `/v1/skills` serves 0.32.0; and `/v1/changelog` lists 4.63.0 to 4.65.0. Nothing is removed. **Breaking for a Rust app** that builds a `BottomNavItem`: it has two more fields, so end it in `..BottomNavItem::default()`. Refs mzizi-dev/mzizi-registry#866.

### Changed — registry pin moves to v4.62.0 (2026-12-24)

`scripts/registry-ref.json` pins mzizi-registry `4145e8e` (v4.62.0, mzizi-registry#875; was `4b1a25d`). A caller sees: `mzizi-bottom-nav` shows five names in full on a 320 px phone; `mzizi-bottom-nav` and `mzizi-sidebar` no longer stop a page that has no address yet; and `/v1/changelog` lists 4.62.0. Nothing is removed. Refs mzizi-dev/mzizi-registry#866.

### Changed — registry pin moves to v4.61.0 (2026-12-24)

`scripts/registry-ref.json` pins mzizi-registry `4b1a25d` (v4.61.0, mzizi-registry#874; was `9bed831`). A caller sees: `mzizi-bottom-nav` takes `inFlow` and then stands below the page in place of over it; fixes in `mzizi-header`, `mzizi-sidebar`, `sidebar` and `mzizi-profile-parts`; and `/v1/changelog` lists 4.61.0. An app that shows the profile card takes the new `styles/pattern/mzizi-profile.css` with it. Nothing is removed. Refs mzizi-dev/mzizi-registry#866.

### Changed — registry pin moves to v4.60.0 (2026-12-24)

`scripts/registry-ref.json` pins mzizi-registry `9bed831` (v4.60.0, mzizi-registry#873; was `ce3f1c1`). A caller sees: 18 more icons in `mzizi-icons` and `site-icons` (247 in all), among them `trophy`, `calendar-plus` and `utensils`; fixes in `mzizi-profile-card` and `mzizi-profile-parts`; the crates are 0.19.0; and `/v1/changelog` lists 4.60.0. Nothing is removed. Refs mzizi-dev/mzizi-registry#866.

### Changed — registry pin moves to v4.59.0 (2026-12-24)

`scripts/registry-ref.json` pins mzizi-registry `ce3f1c1` (v4.59.0, mzizi-registry#872; was `32f6cde`). A caller sees: 706 components, with `mzizi-tv-settings` new; `mzizi-header` and `mzizi-sidebar` take `shortName`; fixes in `mzizi-profile-parts`, `mzizi-profile-tabs`, `sidebar`, `mzizi-bottom-nav` and `use-remote-navigation`; and `/v1/changelog` lists 4.59.0. An app that uses the interest and activity tabs takes the new `styles/pattern/mzizi-profile.css` with them. Nothing is removed. Refs mzizi-dev/mzizi-registry#866.

### Changed — registry pin moves to v4.58.0 (2026-12-24)

`scripts/registry-ref.json` pins mzizi-registry `32f6cde` (v4.58.0, mzizi-registry#871; was `63ba234`). A caller sees: 705 components, with `mzizi-tv-nav`, `use-remote-navigation` and `mzizi-reading-page` new; `mzizi-profile-card` takes `signIn` and then shows a signed-out person a Sign in button; `mzizi-icons` gains `log-in` and `laptop`; `switch` keeps its shape in an app that gives buttons a minimum height; the crates are 0.18.0; and `/v1/changelog` lists 4.58.0. An app that installs the TV menu or the reading page also loads its stylesheet from `styles/pattern/`. Nothing is removed. Refs mzizi-dev/mzizi-registry#866.

### Changed — registry pin moves to v4.57.0 (2026-12-24)

`scripts/registry-ref.json` pins mzizi-registry `63ba234` (v4.57.0, mzizi-registry#870; was `91c7328`). A caller sees: `/v1/architecture` lists five rungs, with N13 identity new, and `/v1/architecture/nodes/13` answers 200 where it was 404; the nine profile and settings screens carry the category `identity` and node 13, with the same names and install addresses; 702 components, with `mzizi-identity` (the sharing, name and grouping rules) new; the activity picker groups by chosen interest and both pickers can show a sign-in line; the header, bottom menu, sidebar, user menu and settings rows draw a visible focus ring again; `mzizi-icons` gains `video-off`; and `/v1/changelog` lists 4.57.0. Nothing is removed. Refs mzizi-dev/mzizi-registry#866.

### Changed — registry pin moves to v4.56.0 (2026-12-24)

`scripts/registry-ref.json` pins mzizi-registry `91c7328` (v4.56.0, mzizi-registry#869; was `4b0ccc9`). A caller sees: 701 components, with `mzizi-profile-card`, `mzizi-profile-tabs` and `mzizi-profile-parts` new; `/v1/brand` lists Bundu Family (baobab, the wild dog mark) and its assets go from 6 to 10; the header, the floating bottom menu, the sidebar and the settings rows are the new ones; `mzizi-icons` gains `briefcase`; and `/v1/changelog` lists 4.56.0. An app that installs the profile components also loads `styles/pattern/mzizi-profile.css` from the registry. Nothing is removed. Refs mzizi-dev/mzizi-registry#866.

### Changed — Cloudflare logs, traces and issues are on (2026-12-24)

- The Workers' logs, traces and issues are on. A trace covers one request in
  ten, and stored addresses keep no query, because one can carry a sign-in
  code or an email.

### Changed — registry pin moves to v4.55.0 (2026-12-23)

`scripts/registry-ref.json` pins mzizi-registry `4b0ccc9` (v4.55.0, mzizi-registry#864; was `6138005`). A caller sees: the token stylesheets carry the bigger website headings behind `data-mzizi-headings="site"`, `mzizi-icons` and `site-icon` draw 212 glyphs, the listing, place and alert cards have a full outline in place of a side stripe, `/v1/skills` serves `@nyuchi/mzizi-skills` 0.31.0, and `/v1/changelog` lists 4.55.0. Refs mzizi-dev/mzizi-registry#838.

### Changed — registry pin moves to v4.54.0 (2026-12-22)

`scripts/registry-ref.json` pins mzizi-registry `6138005` (v4.54.0, mzizi-registry#855; was `e40b31f`). A caller sees: the token stylesheets raise Tailwind's numbered steps to the Bundu Order (`gap-4` is 17px), 62 components drop their own off-Order sizes, the default `switch` thumb sits inside its track, `mzizi-mark` is the tree, `/v1/skills` serves `@nyuchi/mzizi-skills` 0.29.0, and `/v1/changelog` lists 4.54.0. Nothing is removed. Refs mzizi-registry#838.

### Changed — registry pin moves to v4.53.0 (2026-12-22)

`scripts/registry-ref.json` pins mzizi-registry `e40b31f` (v4.53.0, mzizi-registry#849; was `1091dad`). A caller sees: `/v1/brand` and the token routes follow the Bundu Order (spacing, a 5px smallest radius, page margins of 17, 28, 35 and 42px, heading sizes, content widths and shadows); touch controls are drawn at 42px, fields at 45px, and 49px is for hero buttons and calls to action, with 28, 33, 36, 42 and 49px on a desktop; component sources import Mzizi's own icons, and `mzizi-icons` carries them; `/v1/skills` serves `@nyuchi/mzizi-skills` 0.27.0; and `/v1/changelog` lists 4.53.0. Nothing is removed. Refs mzizi-registry#838.

### Changed — registry pin moves to v4.52.0 (2026-12-22)

`scripts/registry-ref.json` pins mzizi-registry `1091dad` (v4.52.0, mzizi-registry#836; was `5a9c960`). A caller sees: `/v1/brand` and the token routes draw desktop controls at their size roles instead of the hit-region floor (mzizi-registry#829); `BrandMark` and `nyuchi-logo` sources write Nyuchi, Mukoko and Kweli; `/v1/skills` serves `@nyuchi/mzizi-skills` 0.26.0; `/v1/changelog` lists 4.52.0; and the new `docs-shell`, `site-head-meta`, `site-seo`, `reading-time`, `server-problem` and `server-m2m` items are served. Refs mzizi-dev/mzizi-registry#835.

### Changed — dependency and Actions updates (2026-12-21)

The open Dependabot updates land together. `hono` moves to 4.13.26, `wrangler` to 4.173.1, `vite-plus` to 1.10.0 and `@cloudflare/workers-types` to 5.20261210.1 (all minor or patch). In the workflows, `actions/setup-node` moves from v7.1.0 to v7.2.0 and the `nyuchi/.github` `next-version` action moves to a newer pinned commit. No API response changes. Supersedes #189 and #190.

### Changed — Dependabot pull requests skip the changelog check

A pull request whose author is `dependabot[bot]` passes `changelog / entry required` without a `CHANGELOG.md` entry. Every other author is unchanged. No response changes.

### Security — `ws` held at 8.23.0 or later

`ws` moves off 8.21.0 through an npm override, `"ws@<8.23.0": ">=8.23.0"`. That range is the fix for GHSA-37g9-w4hg-h9qr (high, CVE-2026-140009). `ws` reaches this repository only through `miniflare` and `@vitest/browser`, so it is a dev dependency and nothing a caller of the API receives changes.

### Fixed — production parity ignores the zone HSTS header

`scripts/parity.mjs` no longer compares `Strict-Transport-Security` when the baseline is `api.mzizi.dev`. The mzizi.dev zone HSTS replaces that header with `max-age=15552000`. The Worker still sends `max-age=63072000; includeSubDomains; preload`, which a local Worker-against-Worker run and the API tests check. No response changes.

### Changed — TypeScript moves to v6 and Dependabot ignores TypeScript 7 (2026-11-28, #178)

The Worker's TypeScript is 6.0.3. Dependabot ignores TypeScript major version 7 until the org adopts it by hand. Build tooling only: no change to any response or behaviour.

### Changed — the registry pin moves to the skills 0.25.0 regeneration (2026-11-28, #184)

Closes #184. `scripts/registry-ref.json` moves from 93600f0 (#752) to 5a9c960, mzizi-registry main at the merge of #763. `/v1/skills` now serves `@nyuchi/mzizi-skills` 0.25.0, whose text says `mz add` and `mz floor` where it said `mzizi add` and `mzizi check`; its `meta.version` is 0.25.0. The test that names the skills version follows.

### Changed — staging wording removed from comments (2026-11-28)

Comments in the release and Dependabot workflows no longer describe a `staging` branch; the repo is trunk-based. No behaviour changes.

### Security — parity report escapes backslashes (2026-11-28, #180)

`scripts/parity.mjs` escapes backslash before pipe when it writes Markdown table cells (CodeQL js/incomplete-sanitization). A development script only: no change to any API response.

### Changed — docs say `mz add`, not `mzizi add` (mzizi-api#174, 2026-11-24)

The CLI is one binary, `mz`, built in mzizi-dev/mzizi-cli; `mzizi` is a deprecated alias. The README row for `GET /v1/astro/{name}` and a source comment now say `mz add --target astro`. No behaviour change. The `npx @nyuchi/mzizi-cli add` hint in responses still works and is unchanged.

### Changed — brand wordmarks take an initial capital (mzizi-registry#752, 2026-11-23)

The registry pin moves on from 4.49.0 (`66aea7e`) to `93600f0`, the merge of mzizi-registry#752. `GET /v1/brand` changes for callers:

- `voiceAndTone.doList[0]` now says to write every brand wordmark with an initial capital (Mukoko, Nyuchi, Shamwari, Bundu, Mzizi, Kweli), and `dontList[0]` not to write them in lowercase or in capitals. Before, the API said the opposite: "Use lowercase for all brand wordmarks".
- `ecosystem[shamwari].role` is "AI companion with open weights". It was "Sovereign AI companion".
- The `bundu` row names pillars, initiatives, projects and the Mukoko apps. There are no "sister brands" any more.

Registry item titles are capitalised the same way, for example "Mzizi Listing Card". The doctrine served by the API follows the same rulings. Code identifiers (item names, slugs, package names) are unchanged.

### Changed — registry data pinned to mzizi-registry 4.49.0 (2026-11-23)

The API data is generated from the published 4.49.0 registry commit. This updates the Bundu Floor guidance, DiscoverShell contract, Rust token sources and the registry changelog served by the gateway.

### Changed — registry data pinned to mzizi-registry 4.45.0 (2026-11-20)

The registry pin in `scripts/registry-ref.json` moves from `7c6449a` (v4.37.0) to `4b488a2`, the commit the annotated tag `v4.45.0` points at. Every route still answers the same shape and status; the data it serves is the registry's.

- **Bundu floor, 4.45.0 (owner, 2026-11-19).** The hit area is 45px on touch and 24px on a desktop (was 49px and 28px), and the gap between adjacent controls is 9px (was 7px). `/v1/brand` (`componentSpecs`, `accessibility`: `minTouchTarget`, `defaultTouchTarget`, `minTouchTargetPointerFine` 24, `minControlGap` 9), `/v1/architecture`, `/v1/ecosystem` and the AI instructions state the new values.
- **Spacing tokens.** The generated token files (`/v1/ui/mzizi-tokens-*`, `mzizi-tokens-globals`) gain the per-layer spacing tokens (`--space-page-x`, `--space-card-gap`, `--space-control-between`, and their `-dense` steps) and the new control heights. `/v1/ui/mzizi-a11y-audit` and `/v1/rs/mzizi-a11y-audit` check touch targets against 45px.
- **`/v1/changelog`** and **`/v1/changelog/{version}`** now include the 4.38.0 to 4.45.0 releases; the newest entry is 4.45.0 and `meta.total` is 110 (was 101).
- **`/v1/ui`** and **`/v1/ui/{name}`**: `button` sets no styling class (pattern: unstyled, #708), its dependencies are `radix-ui` only, and it depends on the new `ui-variants` item. `class-variance-authority` is gone from the dependency lists of `/v1/ui` and its filtered variants. The docs of `button` carry the new sizes.
- **`/v1/rs/{name}`**: `alert`, `badge`, `card`, `chart`, `markdown-renderer`, `progress`, `safe-area-frame` and `separator` now report crate `mzizi-roots` (not `mzizi-ui`). `button`, `mzizi-seo` and `mzizi-tokens-rust` carry the new Rust sources, and `mzizi-tokens-rust` gains the per-family record.
- **React sources.** `chat-input`, `prompt-input`, `inline-edit`, `note-editor`, `search-bar` and `tag-input` carry the new code (IME composition guards on Enter); `ui-variants` is new; the app and discover components use the `gap-control-between` and `p-container-dense` tokens.
- **Text.** The `markdown-renderer` description and docs (`/v1/ui/markdown-renderer`, `/v1/search`, `/v1/rs/markdown-renderer`) name `mzizi-roots` and the unstyled Roots API.
- **Parity.** Against production, 1645 requests: 1579 identical, 66 intentional differences, all bodies, each listed in `scripts/parity.mjs` `EXPECTED` under the 4.45.0 pin with its reason; 0 unexplained. The production baseline at 7c6449a is unchanged, so the earlier pin's entries are pruned.
- **Doctrine data** gains seven engineering constraints (the `genetic-code-engineering-constraints` set) under the Ubuntu doctrine.

### Added — the Rust (workers-rs) port of the API runtime, beside the TypeScript Worker (2026-11-17)

Refs #156 (Phase A). Owner decision, 2026-11-17: Mzizi is Rust-first.

- **`crates/mzizi-api-worker`: api.mzizi.dev's runtime in Rust.** A `workers-rs` Worker that reproduces every route, method, status code, body and header of the Hono Worker (CORS, the security headers, cache headers, `X-Mzizi-Source`), the 308 redirect order (repeated slashes, then a trailing slash, then renamed components) and Hono's path and query decoding. It serves the same `src/data/*.json` that `npm run build:data` generates, embedded in the wasm module. Parity against production and against the TypeScript Worker: 1645 requests, 1645 identical, 0 unexplained differences.
- **`crates/mzizi-api-types`: a serde type for every response body** and for the registry data shapes (`RegistryItem`, `AstroDocument` and the rest), with field order as served, so mzizi-cli and other clients compile against the API's contract. Publishable to crates.io (Apache-2.0); not published yet.
- **`wrangler.rust.jsonc`** builds the Rust Worker with `worker-build` under its own name, with no account, routes or workers.dev subdomain, so both Workers run side by side under `wrangler dev`. The CI `rust` job runs `cargo fmt`, `clippy` (native and wasm32), `cargo test` (the port of `test/api.test.ts`), `cargo publish --dry-run`, a dry-run bundle, and parity between the two Workers.
- **Cold isolates parse only what a request reads.** `build.rs` packs the bundled data: a keyed lookup (one component, its source, a skill, a changelog version) parses that one value, and `/v1/ui` and `/v1/search` read a slim index of the items. A first `/v1/ui/{name}` on a fresh isolate no longer parses `sources.json` (4 MB) and `components.json` (1 MB) inside the request. That parsing made the preview answer a few requests in a burst with Cloudflare error pages.
- **The Rust Worker routes on the raw request path, as Hono does.** Paths with `.` or `..` segments (literal or `%2e`), backslashes or `^` now get production's answers (`/v1/ui/./button` is a 405, `/v1/ui/a\b` a component 404, `/nope/x^` echoes `/nope/x%5E`); the redirect and header rules still read the resolved path. `scripts/parity.mjs` sends 18 such paths as-is (×3 methods) when both targets are deployed; a literal `.` or `..` segment compares only between custom domains, because workers.dev and `wrangler dev` resolve it before the Worker.
- Nothing served changes in this entry. The cutover that makes this Worker production is the next entry, `Changed — api.mzizi.dev is served by the Rust Worker`.

### Added — crates.io publishing for `mzizi-api-types` (2026-11-17)

Refs #156. The owner confirmed `CARGO_REGISTRY_TOKEN` is an org-level secret that works across repositories.

- **`.github/workflows/publish-crates.yml` publishes `mzizi-api-types` to crates.io**, modelled on the mzizi-registry crates workflow. It runs on a push to `main` that touches the crates, and on manual dispatch with `dry_run` defaulting to true. A run with nothing new to publish is a no-op.
- **Gate on the exact commit:** format, clippy with `-D warnings`, tests and `cargo package` of `mzizi-api-types` run again before anything is uploaded. The worker needs the generated `src/data/` and is not part of this gate.
- **Version policy:** the version is checked by the org's shared `next-version` action (nyuchi/.github#80), pinned to the same commit as mzizi-registry, with the tag prefix `mzizi-api-types-v`. A version already on crates.io is skipped, never re-uploaded; a missing `CARGO_REGISTRY_TOKEN` fails the run only when there is something to publish.
- **Changelog gate:** a version with no `CHANGELOG.md` entry since the previous crate tag fails before anything is built or uploaded.
- **Tag and release:** after the crate is on crates.io, the run tags `mzizi-api-types-vX.Y.Z` and creates the GitHub release with its changelog notes, using `RELEASE_BUMP_TOKEN`.
- **Off main is always a dry run:** a dispatch from any branch or tag other than `main` can only dry-run; publishing and tagging need the `main` ref. The publish step builds without running dependency build scripts while the token is set (`--no-verify`, after the gate has packaged the same commit).
- **Publishable set:** the workflow fails if any crate other than `mzizi-api-types` becomes publishable, or if `mzizi-api-types` depends on a path crate. `crates/mzizi-api-worker` stays `publish = false`.
- **The crate's manifest is publishable as it is:** description, Apache-2.0 licence (the repository's `LICENSE`), repository, homepage, README, keywords, categories, `rust-version` and version `0.1.0`. `cargo publish --dry-run -p mzizi-api-types --locked` passes. Nothing is published by this entry; the first upload happens when the workflow runs on `main`.

### Changed — api.mzizi.dev is served by the Rust Worker (2026-11-17)

Refs #156. Owner approval, 2026-11-17: the cutover to the Rust port, and the domain
switch that goes with it.

- **`wrangler.jsonc` now builds and runs the Rust Worker** (`crates/mzizi-api-worker`, `main` `crates/mzizi-api-worker/build/index.js`). The Worker keeps its name `mzizi-api-gateway`, its account, the `api.mzizi.dev` custom-domain route, `workers_dev`, observability and the compatibility date. The build is `scripts/build-rust.sh`: the registry data, a Rust toolchain if the build image has none (rustup, non-interactive), the `wasm32-unknown-unknown` target, and `worker-build` 0.9.0.
- **The toolchain is pinned:** `rust-toolchain.toml` names `1.97.0`, the stable release the CI `rust` job used, with `rustfmt`, `clippy` and the wasm32 target.
- **The TypeScript Worker is kept for rollback and parity** as `wrangler.ts.jsonc`: the same name, account and route, `main` `src/index.ts`. `npx wrangler deploy -c wrangler.ts.jsonc` redeploys it to `api.mzizi.dev`. The TypeScript source and its tests stay in the repository.
- **Parity evidence (2026-11-17).** Strict parity (`node scripts/parity.mjs --strict`) of the Rust Worker against `https://api.mzizi.dev`: 1645 requests, 1645 identical, 0 unexplained, and the same on a second run. The owner's edge-preview runs of the deployed Rust preview against production were 1645/1645, twice. Covers all 693 component slugs.
- **Rollback:** revert this pull request (the merge redeploys the TypeScript Worker), or run `npx wrangler deploy -c wrangler.ts.jsonc`, then revert so the next merge does not bring the Rust Worker back.
- The CI `worker` job dry-runs `wrangler.ts.jsonc`; the `rust` job dry-runs `wrangler.rust.jsonc` and `wrangler.jsonc` and runs parity between the TypeScript Worker (port 8787) and the Rust Worker (port 8788).

### Changed — Dependabot proposes no semver-major updates (2026-11-14)

No issue: records the CI change already on `staging` (`1a16293`), so the release that carries it has notes.

- `.github/dependabot.yml` ignores `version-update:semver-major` for both the `github-actions` and the `npm` ecosystems, so a major bump arrives only when someone chooses it (owner, 2026-11-12). The ignore rule never blocks security updates. Dependabot reads its configuration from `main`, so the rule takes effect once this release lands.
- Nothing served changes: no route, response or header moves.

### Changed — registry pin f94666b (v4.36.0) to 7c6449a (v4.37.0): the desktop tier in `/v1/brand`

- **`/v1/brand` `accessibility` carries the pointer-aware floor.** It gains `minTouchTargetPointerFine` 28 and `bodyPxPointerFine` 15 beside the unchanged `minTouchTarget` 49 (mzizi-registry#675). Until now only `/v1/architecture`, the token files and the doctrine stated the desktop tier, so a tool that read the brand data listed 49px as the only hit region. Touch is unchanged: a 49px hit region and 17px body. Existing fields keep their values; the response only gains two keys.
- **`/v1/changelog` gains 4.37.0.** Nothing else in the registry moved: still 693 components, the same skills bundle (`@nyuchi/mzizi-skills` 0.20.0).
- Parity against production: 1644 requests, 0 unexplained, 0 contract failures; the 4 intentional differences are response bodies only, recorded in `EXPECTED` (`PIN_7C6449A`). The entries for the earlier pin were pruned, because production already serves them.

### Changed — registry pin a64e57f (v4.29.0) to f94666b (v4.36.0): the pointer-aware Bundu floor

- **The Bundu floor is now two tiers** (mzizi-registry#666, owner decision 2026-11-12). Touch is unchanged: a 49px hit region and 17px body. On a desktop with a fine pointer at 64rem and up the hit region is 28px and body text is 15px (body-large 17px, native fields 36px, captions 14px; the spacing floor, contrast and APCA are unchanged). **This API does not project the new fields:** `/v1/brand` is byte-identical to before (its `minTouchTarget` stays 49, the touch value). The two tiers are in the served token files (`/v1/ui/mzizi-tokens-globals`, `mzizi-tokens-rust` and `mzizi-tokens-typescript`), the `/v1/architecture` implementation rules, and the doctrine and AI-instruction text (`/v1/ai/instructions/*`).
- **`/v1/ui` serves 693 components, up from 690** (node 2 from 409 to 412): `device-code` (RFC 8628 device pairing, Astro, with a Rust build), `device-code-format` and one more new item. `app-bar-chart` documents nullable values (BarChart 1.2.0, withheld counts).
- **`/v1/skills` serves `@nyuchi/mzizi-skills` 0.20.0** (was 0.19.0): the same twelve skills, with `meta.version` 0.20.0 on every `/v1/skills/*` response. **`/v1/changelog` gains 4.30.0 to 4.36.0.**
- Parity against production: 1631 requests, 0 unexplained, 0 contract failures; the 67 intentional differences are response bodies only, recorded in `EXPECTED` (`PIN_F94666B`). The test that pins the skills version now expects 0.20.0.

### Changed — the agent guides state the owner's release rule (2026-11-12, [mzizi-dev/mzizi-registry#661](https://github.com/mzizi-dev/mzizi-registry/issues/661))

- `AGENTS.md` and `CONTRIBUTING.md` state the owner's release rule: the owner approves major releases only; minor and patch releases (the `staging` → `main` release PR, its tag and the sync-back into `staging`) and merges of green PRs that have passed review are done by agents following the repo's playbook, without asking the owner (owner, 2026-11-02). The "Releases" bullets, "the owner's release pull request" for a pin bump, and the progress-report line (report ticks never publish, release, merge or deploy without the owner's approval) now state it. Merge method, the merge gate, auto-merge and the changelog rules are unchanged. Nothing served or published changes.

### Changed — registry pin f673a91 (v4.28.0) to a64e57f (v4.29.0): skills 0.19.0

- **`/v1/skills` serves `@nyuchi/mzizi-skills` 0.19.0** (was 0.18.0): the same twelve skills, with facts corrected in the release skills (`ship-release`, `pr-gates`, `registry-propagation`) and in `mzizi-language` and `mzizi-roots` (mzizi-registry#645). Skill bodies and some descriptions change, and `meta.version` reads 0.19.0 on every `/v1/skills/*` response. No skill is added or removed.
- **`/v1/changelog` gains 4.29.0.** The component count is unchanged (690).
- Parity against production: 1630 requests, 0 unexplained, 0 contract failures; the 17 intentional differences are response bodies only, recorded in `EXPECTED` (`PIN_A64E57F`). The test that pins the skills version now expects 0.19.0.

### Changed — registry pin b25c9aa (v4.26.0) to f673a91 (v4.28.0)

- **The API serves registry v4.28.0** (mzizi-registry#644, which carries 4.27.0 too). `/v1/ui` goes from 675 to 690 components and node 2 from 394 to 409: fifteen new `react-*` items (`react-alert` to `react-tooltip`, #640), the React builds `@bundu/ui` ships. Existing items of the same names are untouched.
- **Dioxus is gone from served prose** (#636): node, brand, ecosystem and AI-instruction text. **Breaking** only for a caller matching `"dioxus"` in `rust.descriptors`, which is no longer listed.
- **Component sources and descriptions move** with the registry's spacing-floor and `-text` token fixes (#631, #634). `/v1/changelog` gains 4.27.0 and 4.28.0.
- Parity against production: 1598 requests, 0 unexplained, 0 contract failures. The 128 intentional differences are all response bodies, recorded in `EXPECTED` (`PIN_F673A91`). No status, header or redirect moves.

### Changed — dependency bumps (hono, workers-types, wrangler)

- **Dev and runtime dependencies move to their latest minor and patch releases**: `hono` 4.13.14 to
  4.13.16, `@cloudflare/workers-types` 5.20261025.1 to 5.20261102.1 and `wrangler` 4.152.0 to 4.156.1. No
  route, response or header change for a caller of the API.

### Removed — Dioxus from `/v1/rs/{name}` (mzizi-registry#635)

- **`target: "dioxus"` is gone from every 200 body of `/v1/rs/{name}`** (the 55
  components that have a Rust build at the current pin). The envelope keeps
  `name`, `type`, `description`, `crate` and `files`. Nothing replaces the field:
  the API names no Rust rendering target. A client that read `target` gets
  `undefined`; none in the Mzizi repositories requires it. The frozen port
  `scripts/registry-handlers/rs.ts` changes in step (the `target` line and its
  Dioxus wording in comments), because `scripts/extract.ts` checks the
  projection against it.
- **README** no longer says `/v1/rs/{name}` serves "Dioxus" source, and the
  "Renderer" note no longer says Dioxus remains a dependency.
- **`scripts/parity.mjs`** gains a `GET /v1/rs/*` entry for the 55 differences:
  status 200, body only, only in `$.target`. Remove it once production serves the
  change. Production still serves `target: "dioxus"` until the registry pin
  moves; the registry's own `/v1/rs` output is the upstream to fix (tracked in
  mzizi-registry#635).
- History entries below that mention Dioxus stay as written.

### Removed — the registry pin bot (2026-11-04, owner decision: "Remove the pin bot I think it more of a problem than an advantage")

- `.github/workflows/registry-pin-bump.yml` and `scripts/registry-pin-bump.mjs` are deleted. Nothing opens, rebuilds or merges a `bot/registry-pin` pull request any more, hourly or on a registry dispatch.
- **What a maintainer sees differently.** The pin (`scripts/registry-ref.json`) moves only when a person changes it in a pull request into `staging` (`npm run build:data`, typecheck, check, test, then `npm run parity`, with intended differences in `EXPECTED`), and it reaches `main` with the owner's release pull request. That pull request needs a changelog entry like any other. The `RELEASE_BUMP_TOKEN` secret is no longer used here.
- The pin bot's open pull request #123 is closed. The branch `bot/registry-pin` is left for the owner to delete.
- `changelog.yml` no longer sets `EXEMPT_BRANCH` or `PIN_FILE`, so no branch is exempt from the changelog check. `scripts/changelog-gate.sh` and its test are untouched, since they are shared byte for byte across the Mzizi repositories; the unset exempt-branch option stays there unused.
- README, AGENTS.md, CONTRIBUTING.md and SECURITY.md describe a hand-moved pin: README's "Registry pin bump" and "Owner setup" sections are replaced by "Moving the registry pin".

### Changed — the registry pin moves on to `b25c9aa`, registry v4.26.0: the skills bundle grows from 9 to 12 skills (2026-11-04, [mzizi-registry#617](https://github.com/mzizi-dev/mzizi-registry/pull/617))

- `scripts/registry-ref.json` moves from `c3e6e87` (v4.25.0) to `b25c9aa`, registry `main` at **v4.26.0**, by hand through `staging` in place of the bot's #123. No route, header, redirect or status changes; only response bodies.
- **What a caller sees.** `/v1/skills` (and `/api/v1/skills`) and `/v1/skills/summary` now report `meta.count` 12 and `meta.version` `0.18.0` (`@nyuchi/mzizi-skills`), up from 9 and `0.16.0`: `ship-release`, `registry-propagation` and `pr-gates` are new, and the descriptions and bodies of `mzizi-language`, `mzizi-roots`, `mzizi-design`, `mzizi-architecture`, `discoverability` and `progress-report` change. `/v1/skills/{name}` reports `meta.version` `0.18.0` for every skill, and the `available` list on the `404` for an unknown skill gains the three new names. `/v1/changelog` (and `/api/v1/changelog`) gain the v4.26.0 record.
- **Parity.** 1594 requests: 15 intentional body-only differences from production, 0 unexplained, 0 failing the contract. They are listed in `PIN_B25C9AA_REQUESTS` in `scripts/parity.mjs`, to be removed once production serves `b25c9aa`; the `PIN_C3E6E87` entries are removed because production already serves `c3e6e87`. A new offline test holds the skills count and version.

### Fixed — the registry pin bot's pull request states `No issue:` so the issue check passes (2026-11-04, [mzizi-registry#617](https://github.com/mzizi-dev/mzizi-registry/issues/617))

- **Fixed:** the bot's pull request body now has a `No issue: automated registry pin bump…` line at the start of its own line. The org's `issue attached` check failed every bot pull request (it is opened by the owner's account), which kept the bump from merging by itself. The same four lines are in `mzizi-dev/agent-tools`' copy of `scripts/registry-pin-bump.mjs`. No change for a caller of the API.

### Changed — the registry pin moves on to `c3e6e87`, registry v4.25.0: every component is held to the spacing floor (2026-11-04, [mzizi-registry#623](https://github.com/mzizi-dev/mzizi-registry/pull/623))

- `scripts/registry-ref.json` moves from `1ac4f81` (v4.24.0) to `c3e6e87`, registry `main` at **v4.25.0**, in place of the bot's #123 (which targeted `main`, before the bot moved to `staging` in #120, and stopped on `parity`: with `--strict` every difference counts as unexplained). No route, header, redirect or status changes; only response bodies.
- **What a caller sees.** Component sources on `/v1/ui/{name}` and `/v1/rs/{name}` (277 and 14 of them) use gaps of at least 8px: about 570 `gap-0.5`, `gap-1`, `gap-1.5` and `space-y-1` classes in 315 component files become `gap-2` and `space-y-2`, so an installed component meets the Bundu floor's 7px between controls. `/v1/changelog` (and `/api/v1/changelog`) gain the v4.25.0 record.
- **Parity.** 1593 requests: 294 intentional body-only differences from production, 0 unexplained, 0 failing the contract. They are listed in `PIN_C3E6E87_REQUESTS` in `scripts/parity.mjs`, to be removed once production serves `c3e6e87`.
- **Still under the floor upstream.** Some synced components keep `px-2` or `px-2.5` side padding on their controls (mzizi-registry#625). They are not part of this pin.

### Fixed

- **Parity is not `--strict` on pull requests into `staging` (repository):** `parity.yml` held every pull request to `--strict`, which ignores `EXPECTED`, but `staging` is ahead of production until the next release, so a newer pin's recorded differences (`PIN_1AC4F81`) failed it. Pull requests and merge queues into `staging` now honour `EXPECTED`; those into `main` stay `--strict`. No API change.

### Changed

- **Releases are immutable-release safe (repository):** `main-release.yml` creates the GitHub release as a draft with the changelog-built notes and publishes it once (`.github/scripts/publish-release.sh`), so GitHub's immutable releases (tag and assets locked on publish) cannot break it. The tag is only pushed when the commit has none, never moved, and a published release is never edited. No API change.
- **Registry pin bot targets `staging` (repository):** `registry-pin-bump.yml` sets `PIN_BASE_BRANCH: staging`; `scripts/registry-pin-bump.mjs` (identical to the agent-tools copy) opens, builds and squash-merges the bump on `staging`, and closes a bump PR still open against `main`. `parity.yml` now also runs on pull requests and merge queues into `staging`, so a bump is never merged without parity. The pin reaches `api.mzizi.dev` with the next release (owner, 2026-11-04). No API response changes. Takes effect once the workflow files reach `main`.

### Changed — every release carries notes built from the changelog (2026-11-04, (repository), [mzizi-registry#619](https://github.com/mzizi-dev/mzizi-registry/issues/619))

- The `main-release.yml` minor release builds its notes (the `CHANGELOG.md` entries since the previous release plus a compare link) before it pushes the tag, so a release with no entries fails and tags nothing, and creates the release as a draft that is published once. GitHub's list of merged pull requests is no longer appended, and a manual re-run no longer rewrites a published release's notes (releases are immutable). No API change.
- Staging patch tags (`v*`) no longer carry GitHub's auto text: `staging-version.yml` tags with the org workflow's `create-release: false` (it has no input for notes) and a new `release` job writes the pre-release with the `CHANGELOG.md` entries the merge added and a compare link. A merge the changelog gate exempts says so.
- The new `release notes` workflow tests the scripts and, on a `release/` pull request into `main`, fails when the release would have no changelog entries and prints the notes in the run summary. `AGENTS.md` gains "Release notes (hard rule)".

### Added — the spacing floor on `/v1/brand` and the token sources: the registry pin moves on to `1ac4f81`, v4.24.0 (2026-11-04, [mzizi-registry#617](https://github.com/mzizi-dev/mzizi-registry/issues/617))

- `GET /v1/brand` (and `/api/v1/brand`) now carries the spacing floor in its `accessibility` block: `minInset` 14, `minControlGap` 7, `minLabelGap` 7, `minItemGap` 7 and `minBodyLeading` 1.5 (px, except leading, a unitless ratio). No existing field changes.
- `GET /v1/ui/mzizi-tokens-globals` serves the new `--inset-floor`, `--gap-floor` and `--leading-floor` custom properties and the base-layer rules; the platform token files (`mzizi-tokens-typescript`, `-rust`, `-kotlin`, `-swift`, `-python`, `-react-native`, `-arkts`) carry the 14 and 7 roles. `GET /v1/changelog` leads with the 4.24.0 record.
- Two new offline tests in `test/api.test.ts` assert the brand block and the stylesheet variables, with the numbers typed from the ruling, not read back from `src/data`.
- Parity: 13 intentional differences, all response bodies, recorded in `EXPECTED` (`PIN_1AC4F81`) with their reason; 0 unexplained, 0 failing the contract. Remove them once production serves `1ac4f81`.
- `/v1/tokens` and its `spacingFloor` field, which the registry's docs mention, are not a route of this Worker (it answers 404 there, as it did before this change); this API serves the floor on `/v1/brand` and the token sources.

### Changed — AGENTS.md and CONTRIBUTING.md describe the new `staging` merge-queue rules (2026-11-03)

- `AGENTS.md` "Merge convention" and `CONTRIBUTING.md` now state the target `merge-queue-staging` config (SQUASH, was REBASE; no minimum wait, was 5 minutes; up to 5 entries, ALLGREEN, 60-minute check timeout; `merge-queue-main` stays MERGE). The owner applies it in the repo rulesets; until it reads SQUASH/0, branches stay linear because a REBASE queue drops merge commits with MERGE_CONFLICT.
- They also say: enqueue with `--squash --auto` as soon as the gate is met; forward-port `main`-only commits (the pin bot's) to `staging` before a release; only a major release needs the owner's go-ahead; one `Refs`, `Closes` or `No issue:` line per PR. No API behaviour changes.

### Changed — parity's `EXPECTED` is empty again: production serves `efb5f3a` (2026-11-03, [#112](https://github.com/mzizi-dev/mzizi-api/issues/112))

- The `PIN_B6773AC` and `PIN_EFB5F3A` entries (201 requests) are removed from `scripts/parity.mjs`: the 2026-11-03 release deployed registry v4.23.0 to api.mzizi.dev, and a `--strict` run of this tree against production is identical on all 1592 requests (0 intentional, 0 unexplained, 0 failing the contract). Nothing a caller receives changes.

### Changed — the registry pin moves on to `efb5f3a`, registry v4.23.0: the Bundu floor (2026-11-03, [#112](https://github.com/mzizi-dev/mzizi-api/issues/112))

- `scripts/registry-ref.json` moves from `b6773ac` (v4.20.0) to `efb5f3a`, registry `main` at **v4.23.0** (mzizi-registry#615), taking in v4.21.0 and v4.22.0, in place of the bot's #110 (which targets `main` and stopped on two outdated tests and parity). Nothing else is pinned by hand: no route, header, redirect or status changes, only response bodies.
- **What a caller sees (the Bundu floor, mzizi-registry#597 and #614).** `/v1/brand` `accessibility.minTouchTarget` is **49** (was 48) and `defaultTouchTarget` **49** (was 56); every `componentSpecs` entry carries `minTouchTarget: 49`, the button heights are default 49, `sm` 49, `icon` 49 and `lg` 56 (were 56, 48, 48 and 56), and the input heights are 49 (were 56 and 48); the typography scale serves **Body 17px** (was 16) and **Caption 14px** (was 12), H6 17px (was 16); `accessibility.standard` now reads "APCA 3.0 AAA, with WCAG 2 minimums: body text 7:1, non-body text 4.5:1, UI parts 3:1". `/v1/architecture` (node 2's implementation rules), `/v1/ecosystem`'s mobile-first rationale and the AI instruction sets state 49px, 17px and 14px instead of 56px and 48px. Component sources on `/v1/ui/{name}` and `/v1/rs/{name}` move to 14px type and the size roles. The radii are unchanged (4, 7, 12, 14, 17, pill).
- **Also from the pin:** the light `-text` colours darken for the 7:1 body floor (mzizi-registry#610; e.g. terracotta `textLight` `#8E4928` to `#7B3F23`, hematite `#4A616B` to `#3E515A`), and skills 0.16.0 and the v4.21.0 to v4.23.0 changelog records are served.
- **Tests.** The two offline tests that hard-code `-text` colours (`serves a -text pair on every one of the 21 colour families` and `serves the heritage and experimental text pairs...`) are updated to the values in the registry's `mzizi-tokens-globals.css` at `efb5f3a`; they failed on the bot's #110 for exactly that reason. They remain independent of `src/data` on purpose.
- **Parity** against api.mzizi.dev (still on the earlier pin) on this tree: 1589 requests, 1388 identical, **201 differ, all bodies (status 200 on both sides), 0 unexplained, 0 failing the contract**. `scripts/parity.mjs` lists them as `PIN_EFB5F3A` with the reason (163 on `/v1/ui`, 14 on `/v1/rs`, plus brand, architecture, ecosystem, AI instructions and skills); a request that both this pin and the last one change carries both reasons. Remove these entries, and the `PIN_B6773AC` ones, once production serves `efb5f3a`.
- **Not served here:** `/v1/tokens` is not a route of this Worker, so there is nothing to change for it.

### Changed — TypeScript 7.0.2, the native compiler (2026-11-02)

- `typescript` moves from 5.9.3 to **7.0.2** (Dependabot #105), the native port of the compiler. `tsconfig.json` needed no change: it uses none of the options TypeScript 7 removes (`target`/`module` are ES2022, `moduleResolution` is `Bundler`, no `baseUrl`, `outFile` or `downlevelIteration`), and it already sets `types` explicitly. `tsc --noEmit`, `vp check`, the 66 offline tests and `wrangler deploy --dry-run` pass unchanged. Nothing a caller receives changes: TypeScript only checks types here, and esbuild and wrangler do the bundling.

### Changed — dev dependencies move to the latest minor and patch releases (2026-11-02)

- `hono` 4.13.13 to 4.13.14, `@cloudflare/workers-types` 5.20261019.1 to 5.20261025.1, `vite-plus` 1.3.0 to 1.4.0 and `wrangler` 4.151.3 to 4.152.0 (Dependabot #104; `package.json` floors and the lockfile move together). Nothing a caller receives changes: typecheck, `vp check`, the 66 offline tests and `wrangler deploy --dry-run` pass on this tree, and a local `wrangler dev` answers `/v1/health` and `/v1/ui` with 200.

### Changed — the registry pin moves on to `b6773ac`, registry v4.20.0 (2026-11-02)

- `scripts/registry-ref.json` moves from `0d17818` (v4.18.0) to `b6773ac`, registry `main` at **v4.20.0** (mzizi-registry#602), in place of the bot's #106 (which targets `main` and stopped on `--strict` parity). A caller sees the v4.20.0 record leading `/v1/changelog`, skills **0.15.0** on `/v1/skills` (nine skills: `mukoko-design` and `mzizi-architecture` are new, and descriptions change), and the attestation-provenance wording in `ui/mzizi-verified-badge`, `app/tier-status` and `mzizi-trust-tier-data` (mzizi-registry#593). Component count stays at 675.
- `scripts/parity.mjs` lists the 25 requests whose bodies differ from production as intended for this pin, from #106's strict parity run: 25 differences, all bodies, 0 failing the contract.

### Changed — parity's `EXPECTED` is empty again (2026-11-01)

- Production serves v0.12.0, so the intended differences recorded for it no longer apply. The four binary-only `/v1/ui/{name}` entries (#100) and the `GET /v1/rs/*` Roots 404-message entry (#76) are removed from `scripts/parity.mjs`. Parity against api.mzizi.dev on this tree: 1585 requests, all identical, 0 names new to the candidate. Nothing a caller receives changes.

### Fixed — every name `/v1/ui` lists resolves on `/v1/ui/{name}`, including binary-only items (2026-11-01)

- **Since v0.11.0 (registry v4.18.0), `/v1/ui/{name}` answered 404 for four names `/v1/ui` lists**: `kweli-apple-touch-icon`, `kweli-icon-192`, `kweli-icon-512` and `kweli-icon-maskable-512`. Each is a registry item whose only file is a PNG, so it has no text source. Any client that walks the index failed on them; the mzizi-site build did. They now answer 200, with each file as base64: `encoding: "base64"`, `mime` (`image/png`), `path`, `type` and `target`, the way `/v1/astro` ships assets. An item with no source that is not binary still answers 404 as before.
- `build-data` reads binary-only items from the registry checkout into `src/data/binary.json` (PNG, JPEG, GIF, WebP, AVIF, ICO, WOFF and WOFF2).
- A new offline test walks every name `/v1/ui` lists and requires 200 from `/v1/ui/{name}`. Run with the fix removed, it fails naming the four.
- `scripts/parity.mjs` also checks every name the candidate lists and production does not: `/v1/ui/{name}` must answer 200 with a `files` array, and `/v1/rs/{name}` 200 or 404. `EXPECTED` never excuses these checks. Parity missed this bug because it only probed names production already listed, so the new items were never requested. Run against the broken production with the kweli names held back, the check fails on exactly these four. The 0d17818 pin's `EXPECTED` entries are pruned now that production serves it; the four new answers are the only intended differences. Local parity against api.mzizi.dev: 1585 requests, 4 intentional, 0 unexplained.

### Fixed — release notes when the previous release has no `CHANGELOG.md` (2026-11-01)

- `release_notes.py` treats a previous release with no `CHANGELOG.md` as the first release, as its docstring says. It matched git's "does not exist" message, but in a checkout where the file exists on disk git says "exists on disk, but not in", so the first `main-release.yml` run that met such a tag stopped before tagging. It now asks git directly (`git cat-file -e`).

### Changed — the registry pin moves on to `0d17818`, registry v4.18.0 (2026-11-01)

- `scripts/registry-ref.json` moves from `780457a` (v4.17.0, the entry below) to `0d17818`, registry `main` at **v4.18.0** (mzizi-registry#590), so the release to `main` ships the current registry. On top of v4.17.0 a caller sees the v4.18.0 record leading `/v1/changelog` and skills 0.13.0: seven skills, with `digital-hygiene` and `progress-report`, and new skill descriptions. Component count stays at 675.
- `scripts/parity.mjs` lists every difference against production (150 requests, all bodies) as intended for this pin. Local `wrangler dev` parity against api.mzizi.dev: 746 intentional, 0 unexplained.

### Changed — GitHub releases carry the CHANGELOG entries they ship (2026-11-01)

- Owner, 2026-11-01: a release is not done until its tag and its GitHub release, with notes from `CHANGELOG.md`, exist on the merge commit on `main`. `main-release.yml` now opens each release's notes with every `CHANGELOG.md` entry added since the previous `main` release (`.github/scripts/release_notes.py`, adapted from `mzizi-dev/mzizi`), followed by GitHub's list of merged pull requests. Before, the notes were the pull-request list alone.
- A commit that already carries its minor tag but has no release gets one, and a manual run of the workflow on such a commit rewrites its notes from `CHANGELOG.md`, so an earlier release can be corrected.
- Nothing served changes; only the release pages do.

### Changed — the registry pin moves to `780457a`, registry v4.17.0 (2026-11-01)

- `scripts/registry-ref.json` moves from `f70703d` (v4.8.0) on `staging`, and from `7567c0b` (v4.10.0) on `main`, to `780457a`, registry `main` at **v4.17.0** (mzizi-registry#580). It goes through `staging` in place of the bot's #93, which had stopped on a test count and on `--strict` parity.
- What a caller sees: 675 components (was 656), with N2 at 394, N3 at 84 and N6 at 93; the v4.17.0 record leads `/v1/changelog`; the kweli brand entry and its marks, `--radius-xs`, and the `--tier-*`, `--assurance-*` and `--attestation-*` roles; new versions of existing component sources and descriptions. No route, status, header or redirect changes.
- `/v1/astro/app-brand-mark` now ships six images (Nyuchi, Mukoko and Kweli, light and dark each); the test expected four.
- `scripts/parity.mjs` lists every difference against production (141 requests, all `200` bodies) as intended for this pin, and drops the `/v1/brand` `added` entry, which production already serves. Local `wrangler dev` parity against api.mzizi.dev: 737 intentional, 0 unexplained.

### Security — `undici` held at 7.30.1 or later (2026-10-24)

- **`undici` moves from 7.29.1 to 7.30.1**, through a new npm override,
  `"undici@<7.30.1": ">=7.30.1"` (a minimum, no maximum). It fixes
  GHSA-4qv8-2p9j-2685, GHSA-f72v-6w45-q472 and GHSA-xjj6-f33q-929c (high),
  which the org `audit` job reported. `undici` reaches this repository only
  through `wrangler` → `miniflare`, which pins 7.29.1 exactly, so it is a dev
  dependency and nothing a caller of the API receives changes. The lock holds
  7.30.1, the patched 7.x release, rather than 8.x.

### Changed — `vite-plus` 1.3.0, and every dependency stated as a minimum (2026-10-21)

- **`vite-plus` moves from 1.0.0 to 1.3.0** (oxfmt 0.73, oxlint 1.88, Vitest
  5.0.5). Nothing a caller of the API receives changes: `hono` stays at
  4.13.13, and `vite-plus` is a dev dependency.
- **Every dependency in `package.json` is now a minimum, `>=x.y.z`,** with no
  upper bound (owner, 2026-10-21: "mark packages with minimum acceptable,
  latest shouldn't be a blocker on too old of a version"). Each floor is the
  version the lockfile already resolved, so no resolution moves except the
  `vite-plus` tree. `@cloudflare/workers-types` reads `>=5.20261019.1`, the
  version the lockfile held, not the older `^5.20260928.1` it was declared as.
- One older entry below is reworded, not changed in meaning: a code span that
  wrapped across a line inside a list item is kept on one line, because oxfmt
  0.73 and prettier 3.9.4 indent that wrapped line differently and no
  formatting satisfies both.

### Changed — `/v1/rs/{name}` no longer says the Dioxus source is yours to write

- **The 404 `message` for a component with no Rust build** (`/v1/rs/{name}`, 596
  of the 656 slugs at the current pin) now reads: "This component has no Mzizi
  Roots (Rust) build yet. Roots components are moving to Mzizi's own Rust
  renderer: a pure `render(props) -> String`, with behaviour attached in the
  browser through `web-sys` on the component's `data-slot` root. A Rust build of
  this component would follow that shape. The contract, tokens and variants are
  on `https://api.mzizi.dev/v1/ui/{name}`." It replaces "This component ships for
  React only … the Dioxus source is yours to write against them."
- **Unchanged:** the status (404), the `error` text, every 200 body, and the
  `target: "dioxus"` field on the Rust implementations that exist. Those
  Rust crates are still built on Dioxus 0.7; they are moving to Mzizi's own
  renderer (research track, mzizi-registry#503).
- **`scripts/parity.mjs`** gains a prefix entry, `GET /v1/rs/*`, for these
  596 differences: status 404, body only, and only in `$.message`. Any other
  difference on `/v1/rs/*` still counts as unexplained. Remove the entry once
  production serves the new message.

### Added — Dependabot version updates target `staging` (2026-10-21)

- `.github/dependabot.yml` is new: weekly version updates for GitHub Actions and this repository's package manifests, every entry with `target-branch: staging` (owner rule, 2026-10-21: "all dependabot should target staging not main.") and a seven-day cooldown before a new release is proposed.

### Fixed — the registry pin bot merges with squash (2026-10-21)

- Rebase merging is now disabled org-wide and `main` lands through a squash merge queue, so the bot's
  `merge_method: "rebase"` merge and `mergeMethod: REBASE` auto-merge would be refused and the pin would never move.
  `scripts/registry-pin-bump.mjs` now uses squash for both (with the merge queue, the auto-merge call enqueues the pull
  request). The file stays identical to the copy in `mzizi-dev/agent-tools`. No API change.

### Changed — merging is squash through the merge queue (2026-10-21)

- **Merging is now squash through the merge queue; docs updated.** `AGENTS.md`
  ("Merge convention"), `CONTRIBUTING.md` ("Merging: squash through the merge
  queue"), `CLAUDE.md` and `README.md` (the pin bot's setup, step 3) now give
  `gh pr merge <n> --squash --auto`, which adds a pull request to the queue
  once the merge gate is met. Rebase and merge commits are disabled in the
  repo settings and rulesets (2026-10-21). The squash commit keeps every
  commit message in its body (`COMMIT_MESSAGES`), not the PR body as the
  2026-10-20 entry below said. Updating a branch with its base is fine, and
  the queue tests each pull request against the latest base. README now notes
  that the pin bot's script still asks for a rebase merge. No API response or
  behaviour changed.

### Changed — the merge convention: rebase or squash, never auto-merge (2026-10-20)

- **The repository is no longer described as rebase-only.** `AGENTS.md`
  ("Merge convention"), `CONTRIBUTING.md` ("Merging: rebase, or squash; never
  a merge commit") and `CLAUDE.md` now state the settings read off the GitHub
  API and rulesets on 2026-10-20: rebase and squash are allowed, merge commits
  are not (`allow_merge_commit: false`; the org and enterprise rulesets allow
  only `squash` and `rebase` and require linear history on `main` and
  `staging`), and a squash commit's message is the PR's title and body. The
  2026-09-12 note that squash was off no longer held.
- **No more `gh pr merge <n> --rebase --auto`.** Auto-merge merges on green CI,
  before the org merge gate (runtime verification and code review), so people
  and agents never turn it on. A linear branch is rebased; one carrying merge
  commits, including after "Update branch" (required checks are strict), is
  squashed. Org admins can bypass the rulesets; agents never do, and nobody
  uses `--admin`. The registry pin bot keeps using auto-merge for its own
  `bot/registry-pin` pull request, which the README now says is its only use.
- **Releases and sync-back are written down.** A merge into `main` deploys
  `api.mzizi.dev`, so only the owner, or an agent the owner authorised,
  releases `staging` to `main`: a `release/` branch of `main` plus `staging`'s
  tree, squashed. After each release a sync PR into `staging` (a branch off
  `staging` with `main` merged in, squashed) makes the trees match again. No
  route, response or default changed.

### Fixed — parity's `added` check fails closed on malformed rows and values (2026-10-20)

- **A non-object element no longer crashes the parity run.** The `added`
  check (`EXPECTED` entries with `body:added`, used for `/v1/brand`) ran
  `k in row` on every element, which throws a `TypeError` on a number, string
  or boolean and rejected the whole run. Such an element, and an array where
  an object belongs, is now an unexplained `body` difference.
- **Each added key's value must have its field's shape.** `added` now maps
  each key to a value check: `hex` (`#RRGGBB`) for `textLight`, `textDark`,
  `onContainerLight` and `onContainerDark`, `index` (a whole number of zero or
  more) for `sortOrder`, `nonEmptyString` for `role`, and `mineralFamily`
  (`deep-earth` or `hand`) for `family`. Before this, a null or mistyped value
  passed as long as the key was present.
- **The `added` spec is checked before any body.** A check name must be one
  of `VALUE_CHECKS`' own names, so `constructor`, `valueOf` and the rest of
  `Object.prototype` are unknown checks (`valueOf` used to throw), and a typo
  is reported even when the array it covers is empty.
- **A 200 `/health` body that isn't JSON no longer crashes the run.** It is
  compared as it is, and reported as a body difference.
- **Key order counts only own keys.** `firstDiff` used `in`, which follows the
  prototype chain, so a missing `toString` key read as a key-order difference.
- Identical bodies are not parsed at all; differing ones are parsed once per
  request, and the report's detail is worked out only for a `body`
  difference. The check no longer deletes keys from the parsed body. The
  comparison and the `/health` and `security.txt` normalisation moved to
  `scripts/parity-body.mjs`, tested offline by `test/parity-body.test.ts`.
- **The Parity workflow also runs on a change to `scripts/parity-body.mjs`**
  (`parity.yml` `paths`), with README and CLAUDE.md saying so. No API
  response changes.

### Security — `hono` 4.13.13 and `wrangler` 4.151.3, past GHSA-5r4p-p66f-jhc7 and GHSA-wq5f-xc86-pv6w (2026-10-20)

- **`hono` moves from 4.13.10 to 4.13.13** (`^4.13.13` in `package.json`).
  [GHSA-5r4p-p66f-jhc7](https://github.com/advisories/GHSA-5r4p-p66f-jhc7)
  (CVE-2026-111757, moderate) affects 4.12.4 to 4.13.10, and 4.13.11 fixes it:
  `serveStatic` decodes the request path a second time, so middleware mounted
  on part of a static directory can be skipped for files under it.
- **Not exploitable in this Worker; the bump clears the alert.** The Worker
  imports nothing from `hono` but the `Hono` class: no `serveStatic`, no
  `hono/*` middleware, and no static-assets binding in `wrangler.jsonc`. Its
  one middleware, `app.use("*", …)` in `src/index.ts`, is mounted on every
  path. It applies the redirects, the security headers and the CORS and
  `X-Mzizi-Source` headers, and it runs before any route. The API has no
  authentication or rate limiting of its own to skip: it is read-only and
  public. Responses are unchanged, and parity against production is 1534 of
  1534 identical.
- **`wrangler` (dev only) moves to 4.151.3, whose miniflare 5.20261019.1-beta
  pins `sharp` 0.35.5, past
  [GHSA-wq5f-xc86-pv6w](https://github.com/advisories/GHSA-wq5f-xc86-pv6w).**
  `npm audit` is now 0. Every wrangler since 4.130.0 pins a prerelease
  miniflare (4.147.0 pinned `5.20261001.0-alpha`), so this adds no new kind
  of prerelease dependency. `@cloudflare/workers-types` moves to
  5.20261019.1, the version wrangler 4.151.3 requires as a peer. No runtime or
  response change.

## [2026-10-20]

Released to `main` as `v0.8.0` (#78).

### Changed — documentation for the repository rename and the 2026-10-20 decisions (2026-10-20)

- **The repository is named `mzizi-dev/mzizi-api`** (formerly `mzizi-api-gateway`). The README,
  AGENTS.md, CLAUDE.md and the badges now use the new name. The Worker name, the package name
  and the `X-Mzizi-Source` header are unchanged: they are the deployed Worker's identity and
  changing them is a separate decision. The owner has renamed the repository; GitHub
  redirects the old name.
- **README "The four API gateways"** lists the Mzizi, Nyuchi (B2B), Mukoko (consumer) and Nyuchi
  Servers (internal) gateways, with their repositories and hosts. Only the Mzizi API is built
  here. Decided, not built: the Nyuchi API (including its async-writes data gateway), the Nyuchi Servers API and the Mukoko API are built in Rust; the Mzizi API stays a Hono Worker for now.
- **README "Build targets" and "Fly regions"** record the decisions as direction: Workers,
  containers (a standard OCI image, Docker by default, any OCI runtime) and bare metal, designed in
  the language's RFC-0016 (mzizi-dev/mzizi#123), approved as design only, with every build wave
  waiting for the Phase 0 gate; stateless origins in `jnb`, `cdg` and `sin`, with data services
  staying in `jnb`. No latency figures are claimed.
- **README "Renderer"** records that Mzizi Roots are moving to Mzizi's own `render(props)`
  (mzizi-registry#506 and #510, merged, give seven components that path), and that Dioxus stays in several crates until the
  migration finishes. The registry route `/v1/rs/{name}` still serves the Dioxus source today.

### Added — `CLAUDE.md` for Claude Code (2026-10-07)

- **`CLAUDE.md` imports `AGENTS.md`** and adds what it leaves out: the
  verified commands (including how to run a single test), the build-time data
  pipeline and request path, which files are generated, and the
  `staging` → `main` release and versioning flow. No API response changes.

### Added — `/v1/brand` serves a `-text` pair for all 21 colour families, and each mineral's full record (2026-10-07)

- **Every entry in `minerals[]`, `heritage[]` and `experimental[]` gains
  `textLight` / `textDark`**: the family as text on `--base`, the value of
  `--color-<name>-text` in `mzizi-tokens-globals.css`. Before this a caller
  could find no text value for a family and reached for `darkHex`, an accent
  (mzizi-registry#316). The values come from the registry's own
  `textOnBaseTier()` at the pinned commit, and the build fails if any family
  lacks a pair or if any value differs from that stylesheet.
- **Each mineral also gains `onContainerLight` / `onContainerDark`** (text on
  the mineral's container), **`role`, `family` and `sortOrder`**, so a
  mineral is the whole `MineralToken` from the registry's
  `lib/tokens/palette.generated.ts`, plus `hex`.
- Additive: every field served before keeps its value and its relative order,
  including `hex` (`mineralApiHex`). `scripts/parity.mjs` gains `added`, an
  `EXPECTED` entry that excuses only named new keys and holds the rest of the
  body to production. `/v1/brand` and `/api/v1/brand` use it, and the v4.8.0
  pin's entries, which production now serves, are pruned.
- The served OpenAPI document (the registry's `openapi.yaml` at the pin) does
  not list these fields yet; mzizi-dev/mzizi-registry#480 adds them.

## [2026-10-07]

Released to `main` as `v0.5.0` (#66), `v0.6.0` (#69) and `v0.7.0` (#71).

### Changed — the registry pin moves to mzizi-registry `main` at `f70703d` (v4.8.0) (2026-10-07)

- **The registry pin moves from `81a37ed` (v4.7.0) to `f70703d`**, registry
  `main` at v4.8.0 (mzizi-registry#469), which adds #468: `markdown-parse`
  compiles under `noUncheckedIndexedAccess`, with no behaviour change. It goes
  through `staging` in place of the bot's #67.
- No component is added or removed and no status moves; `EXPECTED` lists the
  3 differences (the v4.8.0 record and the `markdown-parse` source).

### Changed — the registry pin moves to mzizi-registry `main` at `81a37ed` (v4.7.0) (2026-10-07)

- **The registry pin moves from `0caf9dc` (v4.6.0) to `81a37ed`**, registry
  `main` at v4.7.0 (mzizi-registry#467), which adds #465 and #466. It goes
  through `staging` in place of the bot's #67.
- **No component is added or removed** and no status moves.
- **Changed content:** `markdown-renderer` 1.1.0 (`/v1/ui/markdown-parse`,
  `/v1/rs/markdown-renderer`): link addresses with a control character,
  whitespace or credentials are refused, and rich-text lists stay nested with
  `<ol start>`. The v4.7.0 record leads `/v1/changelog`.
- **`scripts/parity.mjs` `EXPECTED`** lists the 4 differences; the 0caf9dc
  entries are in #65.

### Changed — the registry pin moves to mzizi-registry `main` at `0caf9dc` (v4.6.0) (2026-10-07)

- **The registry pin moves from `9f3631c` (v4.5.0) to `0caf9dc`**, registry
  `main` at v4.6.0 (mzizi-registry#464), which adds #455, #459, #461, #462 and
  #463. It goes through `staging`, as #60 did, in place of the bot's #64.
- **One component is added**: `markdown-parse` (registry:lib, node 2), the
  parser `markdown-renderer` now depends on (656 components, 388 on node 2).
- **One status moves**: `/v1/rs/markdown-renderer` 404 → 200, its new Rust
  build (`mzizi_ui::MarkdownRenderer`). `/v1/ui/markdown-renderer` serves the
  safe-by-construction React build (no `dangerouslySetInnerHTML`), and
  `/v1/astro/markdown-renderer` its new Astro build.
- **Changed content:** `app-brand-mark` renders the Mukoko mark (#459, so its
  `/v1/astro` document carries four images; `test/api.test.ts` expects four);
  `mzizi-tokens-globals` carries the container utilities (#455); the v4.6.0
  record leads `/v1/changelog`.
- **`scripts/parity.mjs` `EXPECTED`** lists the 44 differences from production
  with their reasons, beside #62's two `/v1/brand` entries.

### Added — `AGENTS.md` loads the Mzizi dev skills (2026-10-06)

- **`AGENTS.md` gains "Dev skills, progress reports and the merge gate"**, the
  canonical rule block from nyuchi/.github#87, after "Track big work in GitHub
  issues": load the Mzizi dev skills (`digital-hygiene` and `progress-report`),
  clone only into a directory unique to the agent, run dev work on a 10-minute
  progress-report loop whose ticks never publish, release, merge or deploy
  without the owner's approval, and merge only through the merge gate. Docs
  only: no behaviour changes, and CI is unchanged.

### Fixed — `/v1/brand` serves a brand's `accent` family (2026-10-06)

- **`ecosystem[].accent`** is projected on the rows that carry one, as
  `displayName` and `aliases` are. mzizi-registry#449 gave `circles` (Mukoko
  Circles) `accent: "terracotta"` beside its tanzanite primary and said
  `/v1/brand` serves it, but the projection dropped the field, so
  mzizi-dev/packages-npm's canon snapshot lost the terracotta
  `--brand-accent`. Every other row is unchanged.
- **`scripts/parity.mjs` `EXPECTED`** lists the two routes (`/v1/brand`,
  `/api/v1/brand`); the 9f3631c entries are in #60.

## [2026-10-06]

Released to `main` as `v0.4.0` (#61).

### Changed — the registry pin moves to mzizi-registry `main` at `9f3631c` (v4.5.0) (2026-10-06)

- **The registry pin moves from `5067b5e` (v4.4.0) to `9f3631c`**, registry
  `main` at v4.5.0 (mzizi-registry#454), which adds #448, #449, #450, #451,
  #452 and #453. It goes through `staging`, as #56 did, in place of the bot's
  #59.
- **No component is added or removed**, and no status, header or redirect
  moves. The v4.5.0 record leads `/v1/changelog`.
- **Changed content:** `/v1/brand` serves Mukoko Circles as tanzanite with a
  terracotta accent (#449); `discover-meta-list` 1.1.0 is a valid description
  list that hides an empty row (#450); `discover-result-grid` 1.1.0 has an
  error state (#451); `mzizi-tokens-globals` defines `--text-body-sm` and the
  `circles` brand block (#448, #449).
- **`scripts/parity.mjs` `EXPECTED`** lists the 7 differences from production
  with their reasons; the 5067b5e entries are in #56.

## [2026-10-05]

Released to `main` as `v0.1.0` (#50), `v0.2.0` (#54) and `v0.3.0` (#58).

### Added — each release to `main` is tagged as the next minor (2026-10-06)

- **`.github/workflows/main-release.yml` tags each release to `main`** as the
  next minor (`x.y.z` → `x.(y+1).0`) once the `CI` workflow passes on it, and
  creates its GitHub release, under the org versioning policy
  (nyuchi/.github#80). Merges into `staging` stay patches
  (`staging-version.yml`); a major is only made by hand. The releases merged
  untagged were tagged on their existing `main` commits on 2026-10-06:
  `v0.1.0` on `4eccb2e` (#50) and `v0.2.0` on `fcb0f32` (#54), so the next
  release is `v0.3.0`. CI only: no API change.

### Changed — the registry pin moves to mzizi-registry `main` at `5067b5e` (v4.4.0) (2026-10-06)

- **The registry pin moves from `2902393` (v4.3.0) to `5067b5e`**, registry
  `main` at v4.4.0 (mzizi-registry#447), which adds #439, #441, #442, #443 and
  #446. It goes through `staging`, as #53 did, in place of the bot's #55.
- **`/v1/rs/alert` and `/v1/rs/skeleton` answer 200**, the new Rust builds of
  the `ui/alert` and `ui/skeleton` contracts (mzizi-registry#439). Both were
  404 ("has no Rust implementation").
- **No component is added or removed** (655). The v4.4.0 record leads
  `/v1/changelog`.
- **Changed content:** safe-area-frame (React and Rust) is held to its full
  contract (#439); native-select and segmented-control take their full
  contracts (#441); the React toaster is the same component as the Astro one
  (#442); app-bar-chart, app-data-table, app-form-field, app-form-layout and
  ui-variants take the Nyuchi console's deltas (#443). The registry marks the
  safe-area-frame markup and the segmented-control and toaster React APIs
  **Breaking** in its 4.4.0 CHANGELOG.
- **`scripts/parity.mjs` `EXPECTED`** lists the 30 differences from production
  with their reasons; the 2902393 entries are in #53.

### Changed — the registry pin moves to mzizi-registry `main` at `2902393` (v4.3.0) (2026-10-05)

- **The registry pin moves from the hand pin `409a047` (registry staging) to
  `2902393`**, registry `main` at v4.3.0 (mzizi-registry#438), which adds #431,
  #432, #433, #436, #437 and #428. It is back on registry `main`, so the pin bot
  owns it again.
- **`/v1/changelog/4.2.0` answers only the v4.2.0 release.** The pre-1.0
  Doctrine 4.2.0 record is at `/v1/changelog/4.2.0+doctrine`
  (mzizi-registry#436, closing #435). The v4.3.0 and v4.2.0 records lead
  `/v1/changelog`.
- **Six components are added and none removed** (649 → 655): `app-alert`,
  `app-button`, `app-card`, `app-input`, `app-label` and `app-skeleton`
  (mzizi-registry#428).
- **Changed content:** `status-badge` defaults `status` to `stable`. The Rust
  builds of button, card, input, label and status-badge carry their `ui/`
  contract as `CONTRACT` (#428). `discover-open-link` gains the `places`,
  `lingo` and `profile` services (#432, Open in Mukoko 1.2.0).
- `scripts/parity.mjs` `EXPECTED` lists these 50 differences with their
  reasons. mzizi-registry#440 tracks the stable = malachite contract check
  that #428 dropped. No status, header or redirect changes.

### Changed — what the registry pin `409a047` changes in production answers, reviewed for release v0.1.0 (2026-10-05)

- **72 components are added and none removed** (577 → 649): mzizi-registry#398
  (safe-area-frame, preview-canvas, preset-picker, mzizi-email-preview), #418
  (status-badge, mzizi-mark-dark, mzizi-mark-light) and #430 (25 `app-*`
  contract builds, 17 `discover-*` components of the Discover Standard and
  detail pattern, 11 `site-*`, 9 `server-*`, `ui-utils`, `ui-variants`,
  `safe-area`). Counts on `/v1`, `/v1/stats` and `/v1/architecture` follow, and
  list and search answers gain the new names in place; the baseline's own names
  keep their order.
- **`wallet-card` and `mzizi-create-listing` take their colours from N1**
  (mzizi-registry#418, closing #423): mineral gradients with paired container
  text instead of fixed hex under white, and the terracotta cover theme ends on
  `var(--color-terracotta)`.
- `scripts/parity.mjs` `EXPECTED` now lists these 48 differences (and the
  OpenAPI `/astro` paths from #49) with their reasons, replacing the
  mzizi-registry#411 entries production already serves. No status, header or
  redirect changes.

### Added — `GET /v1/astro` and `/v1/astro/{name}`, the Astro target (2026-10-05)

mzizi-registry is now the single source of every component in every format, and a component's pure `.astro` sits beside its `.tsx` and `.rs` there (mzizi-registry#397, #430).

- **`GET /v1/astro/{name}`** serves the Astro implementation as a registry document for `mzizi add --target astro` (agent-tools). It has the `.astro`, or a framework-free `.ts` module the `.astro` files import (`ui-utils`, `server-table`, …), with a `target` under `src/components/mzizi/`. Its flat imports become absolute `/v1/astro/` `registryDependencies`, and its bare imports become npm `dependencies`. Brand assets it imports come as `registry:asset` files with `encoding: "base64"`. An unknown name, or a component with no Astro implementation, is a `404` that says which.
- **`GET /v1/astro`** lists every name it serves.
- The documents are built at build time by the registry's own reader, `lib/astro.ts`, at the pinned commit, so the Worker and the MCP serve the same thing. `scripts/registry-ref.json` moves to the registry commit that adds it.

### Changed — README's rollback no longer points at the registry Worker (2026-10-04)

- **README, "Cutover", step 5 (roll back to the `mzizi-registry` Worker) is
  marked no longer possible.** That Worker served the registry's Next.js app,
  which mzizi-registry removed on 2026-10-02 (mzizi-registry#389), and it is
  being deleted. A new "Rollback" section says what to do instead: revert the
  change in a pull request (the merge redeploys), or, faster, roll this Worker
  back to its previous deployment (`wrangler rollback`, or the Deployments tab
  in the Cloudflare dashboard) and then revert on `main` so the next deploy
  doesn't bring it back. "Status" links it.
- **CONTRIBUTING: the Parity workflow note now says live changes whenever this
  Worker deploys**, not whenever the registry deploys: the registry no longer
  deploys anything. Docs only: no route, response or pin changes.

### Changed — the registry pin bot runs when registry `main` moves, and reads its gate with the workflow token (2026-10-04)

- **Added: `registry-pin-bump.yml` runs on `repository_dispatch`
  (`registry-main-moved`)**, which mzizi-registry's new `notify-pin-bots.yml`
  sends on every push to registry `main` with the existing `RELEASE_BUMP_TOKEN`
  org secret, so a bump opens within minutes of a registry merge. The hourly
  schedule stays as the backstop: on 2026-10-04 GitHub ran it 2–3 hours apart.
- **Changed: the gate reads check runs, commit status and branch rules with the
  workflow's `GITHUB_TOKEN`**, which `registry-pin-bump.yml` now grants
  `checks: read` and `statuses: read`. `RELEASE_BUMP_TOKEN` still pushes, opens
  and merges, and needs no Checks or Commit statuses permission. Those reads
  already worked here because this repository is public; on the private
  agent-tools repository they failed with `403`, so its bot never merged a green
  bump (agent-tools#195).
- **Fixed: a run no longer fails when a person merges the bump mid-run.** If
  `bot/registry-pin` is deleted between the bot's two reads of it, the run says
  so and stops cleanly.
- `scripts/registry-pin-bump.mjs` stays byte-identical to the agent-tools copy.
  README, "Registry pin bump", and CONTRIBUTING are updated to match. No route,
  response or pin changes.

## [2026-10-04]

Merged straight to `main`, with no release tag.

### Added — `AGENTS.md` links the published design system (2026-10-04)

- **`AGENTS.md` links the Design System artifact**
  (<https://claude.ai/artifact/G8CCtAbZ8w717uQ3R5itCc>) and names its source of
  truth, the `design-system/` folder in mzizi-registry, which arrives with
  mzizi-registry#418. Edit the folder, never the artifact page. Docs only: no
  route, response or pin changes.

### Changed — Mukoko Events replaces nhimbe in `/v1/brand`, and the brand rows carry `displayName` and `aliases` (2026-10-04)

- **The registry pin moves to mzizi-registry `2af5e5e`** (main, after
  mzizi-registry#411). This is the owner decision of 2026-10-04 under
  mukoko-dev/nhimbe#155: the nhimbe brand is retired, and the events platform is
  Mukoko Events, at events.mukoko.com, in malachite. On `/v1/brand` (and
  `/api/v1/brand`), `ecosystem[4]` is now `events` instead of `nhimbe`. Item copy
  across `/v1/ui`, `/v1/rs` and `/v1/search` follows: `useCases` say `events`,
  and descriptions say Mukoko Events. The tokens, footer, app-switcher and
  sidebar sources now carry the `events` brand, with `nhimbe` kept as a
  deprecated alias. Two Ubuntu doctrine pages say "Mukoko Events gatherings".
  Strict parity against production showed 94 body differences over 1,368
  requests, every one from this rename. No status, header or redirect changed.
- **`/v1/brand` `ecosystem` rows now project `displayName` and `aliases`**, but
  only on rows that carry them, so every other row is unchanged. Today that is
  only `events`, with `displayName: "Mukoko Events"` and `aliases: ["nhimbe"]`.
  A consumer that keys on the retired name can resolve it through `aliases`.

### Changed — kweli, learning, news and weather join `/v1/brand` (2026-10-04)

- **The registry pin moves to mzizi-registry `50fc537`** (main, after
  mzizi-registry#409; owner decisions under mzizi-registry#404). `/v1/brand`
  (and `/api/v1/brand`) lists four more `ecosystem` rows: kweli (malachite),
  learning (gold: Nyuchi Learning, because every Nyuchi brand is gold), news
  (cobalt) and weather (cobalt). The source file served by
  `/v1/ui/mzizi-tokens-globals` gains `[data-brand]` blocks for weather, kweli
  and learning. The one served by `/v1/ui/mzizi-tokens-typescript` adds kweli
  and learning to `BrandId` and `brandOverrides`, moves the Nyuchi `education`
  industry category from cobalt to gold, and adds a Mukoko `trust` category
  (Kweli, malachite). No other answer changes. Strict parity against
  production showed 4 differences over 1,368 requests.

### Changed — shamwari's mini-app accent is sodalite in the TypeScript tokens (2026-10-04)

- **The registry pin moves to mzizi-registry `e78341e`** (main, after
  mzizi-registry#407). One answer changes: the source file served by
  `/v1/ui/mzizi-tokens-typescript` (`files[0].content`,
  `mzizi-tokens-typescript.ts`) gives shamwari the sodalite mini-app accent,
  `brandAccent("sodalite", "#6E83FE")` (it was tanzanite, `#CE9FFF`), and
  lists shamwari's AI industry category under `sodalite` (it was `tanzanite`).
  This matches `/v1/brand`, which already names sodalite as shamwari's
  mineral. No other field of any answer changes. The pin's other registry
  commits (#406's `contracts/`, which no route reads, an audit setting and
  documentation) change nothing the API serves. Strict parity against
  production showed 1 difference over 1,368 requests.

## [2026-10-02]

Merged straight to `main`, with no release tag.

### Security — security reports go to `security@nyuchi.com` (2026-10-03)

- **`/.well-known/security.txt` now names `Contact: mailto:security@nyuchi.com`**, and `SECURITY.md`'s email fallback behind GitHub private advisories matches, in place of `security@bundu.org` (owner decision, 2026-10-03: one security contact for every repository). `Expires`, `Canonical`, `Policy` and `Preferred-Languages` are unchanged.

### Changed — Vite+ 1.0 replaces prettier and vitest (2026-10-03)

- **Dev tooling only; no API change.** `vite-plus` 1.0.0 replaces the `prettier` and `vitest` dev dependencies. `npm run check` (`vp check`: format, lint, type-aware lint and type check) replaces `npm run format:check` in CI, and `npm test` is `vp test`. The test include moved from `vitest.config.ts` into `vite.config.ts`.

### Changed — the registry pin moves past the registry's Next.js app (2026-10-02)

- **The registry pin moves to mzizi-registry `a38a4d8`** (main, after
  mzizi-registry#389 and #391, which removed the registry's Next.js app and its
  `mzizi-api` Worker). One string the API serves changes: the `mzizi-tokens`
  description now says the tokens are generated from `styles/globals.css` in
  mzizi-dev/mzizi-registry, so the theme and the stylesheet it is read from
  cannot disagree (it said `app/globals.css`, so the registry and the site
  cannot disagree). It appears on `/v1/ui`, `/v1/ui/mzizi-tokens`,
  `/v1/ui/mzizi-tokens/docs` and anywhere else the item's description is
  listed or searched. No other field of any answer changes.
- **The build no longer imports the registry's `app/` tree.** `scripts/extract.ts`
  checks `/v1/search`, the discovery document, `/v1/ui/{name}/docs`,
  `/v1/ui/{name}/versions`, `/v1/ai/instructions/{name}` and `/v1/rs/{name}`
  against the registry's route handlers, which #389 deleted. Those six
  handlers are now ported, unchanged but for formatting, from the registry's
  last commit with them (`270af9f`) into `scripts/registry-handlers/`. They still
  call the pinned registry's own `lib/` readers, so the check is the same
  1,289 search probes and 1,168 handler answers as before. At `270af9f` the
  ported check produces byte-identical `src/data/`.

### Security — undici 7.29.1 (2026-10-02)

- **`undici` 7.29.0 → 7.29.1 and `wrangler` 4.142.0 → 4.147.0** (development
  dependencies; supersedes dependabot's mzizi-api-gateway#28). undici 7.29.1
  fixes two high-severity advisories (GHSA-w293-vg96-wgc3: `BalancedPool`
  could drop custom TLS validation callbacks; GHSA-rfgv-xxqx-mfg5: an
  unrequested WebSocket subprotocol could crash the process) and several
  medium and low ones. undici reaches this repository only through wrangler
  and miniflare, for `wrangler dev` and the build; it is not in the Worker
  bundle, so nothing `api.mzizi.dev` serves changes.

### Changed — lint runs once, from the org-required workflow (2026-10-03)

- **Removed `.github/workflows/lint.yml`.** The `mzizi-dev` org ruleset now runs the shared lint on every pull request through `mzizi-dev/.github`'s `org-lint.yml`, publishing the same five `lint / …` checks, so the repo's own caller only ran lint a second time.

## [2026-09-30]

### Changed

- **`/v1/skills` serves `@nyuchi/mzizi-skills` 0.8.5**, with the same five
  skills and `meta.version` `0.8.5`. The skills now follow language main
  `62a0f32`:
  - `mzizi-language` says to check `LANGUAGE-TRACKER.md` before claiming a
    capability. It teaches the backend `service` (RFC-0011), `mz contract` on
    a service, `mz build` and the MZ08xx codes, and cites RFC-0012 (the
    harness, a draft) and charter v0.4.
  - `mzizi-backend` describes the language's one backend slice: no Workers
    target, and nothing live.
  - `mzizi-roots` says only a service lowers, not a component.

  The `mzizi-language` and `mzizi-backend` descriptions change too.
  `mzizi-design` and `discoverability` are unchanged. The registry pin moves
  to mzizi-registry `270af9f` (registry #387). Strict parity against
  production showed 8 differences, all on `/v1/skills*`.

- **`/v1/skills` serves `@nyuchi/mzizi-skills` 0.8.4**: the same five
  skills and descriptions, with `meta.version` `0.8.4`. Three bodies now
  describe Mzizi as a programming language:
  - `mzizi-language` opens with Mzizi as a general-purpose programming
    language built to make Rust better, the way TypeScript makes JavaScript
    better. It tells the language, the harness at its core and the toolchain
    apart, and states its goals as goals, not results.
  - `mzizi-roots` says Roots is the language's component model, not the
    language.
  - `mzizi-design` names the language and its toolchain first in the
    ecosystem identity.

  `mzizi-backend` and `discoverability` are unchanged (registry #386).

- **`/v1/ui/mzizi-tokens-globals` gains a `-text` token per colour family**,
  the value to use as text on `--base`: `--mineral-*-text`,
  `--heritage-*-text`, `--exp-*-text` and their `--color-*-text` aliases, in
  both themes. Every existing token keeps its value (registry #385).
- The registry pin moves to mzizi-registry `43446ab` (registry #385, #386).
  Strict parity against production showed 9 differences: the eight
  `/v1/skills*` requests and `/v1/ui/mzizi-tokens-globals`.
- The registry pin bot reads the Actions secret `RELEASE_BUMP_TOKEN`, not
  `PIN_BUMP_TOKEN`, the name the owner is creating. The workflow,
  `scripts/registry-pin-bump.mjs` (still byte-identical to agent-tools' copy),
  README and SECURITY.md use the new name. Until the secret exists, every run
  warns and does nothing, as before.

- **`/v1/skills` serves `@nyuchi/mzizi-skills` 0.8.2**, the same five skills,
  with `meta.version` `0.8.2`. `mzizi-design` now has the Mzizi row
  (hematite, Root) in its brand constellation, says hematite is a Heritage
  tone, and says copper is the ecosystem layer rather than Mzizi's own
  surfaces. Its description changes to match. `mzizi-roots` adds "a Mzizi
  surface = hematite" to its `--brand-accent` examples. `discoverability`'s
  OG image guidance names the brand's colour. `mzizi-language` and
  `mzizi-backend` are unchanged. The registry pin moves to mzizi-registry
  `06389e5` (registry #384). Strict parity against production showed 8
  differences, all on `/v1/skills*`.
- **`/v1/ui/mzizi-tokens-globals`: mzizi's default `--primary` is hematite.**
  The stylesheet sets `--primary: var(--heritage-hematite-aa)`, where it was
  `var(--mineral-gold-aa)`. That covers both the default and the
  `[data-brand="mzizi"]` block, and the value is read from the `/v1/brand`
  mzizi row. A page that loads this stylesheet without setting `data-brand`
  now gets hematite instead of gold. The registry pin moves to mzizi-registry
  `e1c1c89` (registry #380, #382, #383). #382 and #383 change nothing the API
  serves. Strict parity against production showed 1 difference, on that item.
- **`/v1/skills` serves `@nyuchi/mzizi-skills` 0.8.1**, the same five skills.
  `meta.version` is `0.8.1`, and each skill's `source` names the repository
  that holds it, `mzizi-dev/agent-tools/mzizi-skills/skills/<name>` (it said
  `mzizi-tools/mzizi-skills/skills/<name>`). `mzizi-roots` now points at the
  public Claude Code plugin (`/plugin marketplace add mzizi-dev/mzizi-registry`,
  `/plugin install mzizi@mzizi`) instead of the private agent-tools one. The
  registry pin moves to mzizi-registry `bcb9b57` (registry #378, #379, #381).
- **`/v1/brand` lists mzizi in the ecosystem table**: meaning Root, Swahili,
  mineral hematite (registry #378).
- **`/v1/architecture` and `/v1/architecture/nodes/12`**: the N12 skills rung
  now says skills are authored in `mzizi-dev/agent-tools` and served from the
  published package, with no database copy (registry #381).
- **`/openapi`**: the `/skills` docs drop the retired `nyuchi-design skills`
  CLI subcommands, and the skill-name example is `mzizi-design` (registry #381).
- Strict parity against production showed 16 differences, all on those four
  route families. `EXPECTED` in `scripts/parity.mjs` now holds only this bump's
  reasons.
- The registry-pin bot (`registry-pin-bump.yml`) also re-checks its pull
  request when the Changelog workflow finishes, so a bump never waits an hour
  for that check.
- **`/v1/skills` serves `@nyuchi/mzizi-skills` 0.8.0: five skills**
  (`mzizi-language`, `mzizi-roots`, `mzizi-design`, `mzizi-backend`,
  `discoverability`). The registry pin moves to mzizi-registry `eb4935e`
  (registry #377). **Breaking:** the eight 0.5.1 skill names that 0.8.0 no
  longer carries now answer 404 at `/v1/skills/{name}`. Strict parity against
  production showed 13 differences, all under `/v1/skills`. (#18)
- The code of conduct names `support@bundu.org` as the reporting address.
  Security reports stay at `security@bundu.org`. (#17)
- **`/v1/rs/{name}` names the crate that compiles each component**, instead of
  `mzizi-ui` for every one, and adds a `git` field. The pin moves to
  mzizi-registry `9b86e03`, which also brings the first Mzizi Roots batch:
  twelve N3 brand components that answer `/v1/rs/{name}` with 200 where they
  answered 404. `/v1/rs/{name}` is now checked against the registry's own
  handler for every component at build time. (#15)

### Added

- `CHANGELOG.md`, backfilled from every merged pull request since the
  repository began (2026-09-09).
- The `changelog / entry required` check (`.github/workflows/changelog.yml`,
  `scripts/changelog-gate.sh`), which fails a pull request that changes a
  non-exempt file without adding to this file. `scripts/changelog-gate.test.sh`
  tests the gate, and the check runs it first. The registry-pin bot's own
  pull request is exempt only while it changes nothing but the pin; a bump that
  someone takes over to port a handler change needs an entry like any other.
- **The registry pin moves by itself.** `registry-pin-bump.yml` keeps one bot
  pull request on `bot/registry-pin` that sets `scripts/registry-ref.json` to
  mzizi-registry `main`. It merges (rebase) only when it is the bot's single
  commit, changes only the pin, moves forward along registry `main`, and every
  check on it is green; otherwise it waits for review. It needs the
  `PIN_BUMP_TOKEN` secret and does nothing without it. (#16)
- The Parity workflow runs on every pull request that changes the pin, or
  parity itself, against production, in `--strict` mode unless the pull request
  edits `scripts/parity.mjs`. (#16)

### Fixed

- README, "Registry pin bump", lists **Checks: Read-only** and **Commit statuses:
  Read-only** for `RELEASE_BUMP_TOKEN`. The bot reads a bump's check runs and
  status before merging; without them it fails with a 403.

## [2026-09-29]

### Changed

- **Search filters on `node` and `category`** (combined with AND), and each hit
  carries `name`, `type`, `title`, `description`, `categories`, `node` and
  `nodeLabel`. It used to filter on fields no registry item carries, so the
  filters matched nothing. `?layer=` is **deprecated**: it still works as an
  alias of `?node=`, and its responses carry `meta.deprecation` and a
  `Deprecation: true` header. The discovery document describes the data as
  files (`data: { source: "files", repository, components }`) and names Mzizi
  as the operator. The pin moves to mzizi-registry `ce68c64` (registry #373).
  (#14)
- **`/v1/ui/{name}/docs`, `/v1/search` and `/v1/ai/instructions/{name}` answer
  from the registry's files** instead of replying
  with `503 {"error":"Database not configured"}`. `/v1/ui/{name}/versions`
  still answers 503, and its body now says why: version history is
  console-owned data and this API has no database. The pin moves to mzizi-registry `f19bb0b`. (#13)
- `wrangler.jsonc` declares `api.mzizi.dev` as this Worker's custom domain, so
  every production deploy keeps it. The owner moved the domain from the
  mzizi-registry Worker to this one on 2026-09-29; parity after the move was
  1,359 requests with 0 unexplained differences. (#12)

### Added

- **A Hono Worker serves the whole public `/v1` API itself**, from registry
  data generated at a pinned mzizi-registry commit (`scripts/registry-ref.json`)
  and bundled into the Worker. It has no origin, no database and no Supabase.
  It keeps the contract api.mzizi.dev served: both `/v1` and `/api/v1`, the
  same query parameters, status codes, bodies and CORS, cache and security
  headers, the `nyuchi-*` to `mzizi-*` 308 redirects and the 410s.
  `scripts/parity.mjs` compares all of it with production. Every response
  carries `X-Mzizi-Source: mzizi-api-gateway; registry=<commit>`, and
  `/.well-known/security.txt` names `security@bundu.org`. (#11)

### Removed

- **Breaking for contributors:** the retired `workers-rs` Rust proxy
  (`Cargo.toml`, `src/lib.rs`) and its build configuration. (#11)

### Security

- A path with repeated leading slashes (`//evil.com/`) no longer produces a
  protocol-relative `Location` on the trailing-slash redirect, which a browser
  would have followed off-site. Repeated slashes are collapsed first, as the
  registry's Next.js host does. (#11)

## [2026-09-27]

### Changed

- README and AGENTS.md: Mzizi owns and operates the gateway, the framework,
  the registry and the docs; Nyuchi runs the console and the revenue side. The
  Bundu Foundation is no longer named as owner. (#9, #10)
- The README's Docs link points at docs.mzizi.dev. (#8)
- The README is split: the human narrative stays in `README.md`, and the
  commands, deployment mechanics and honesty rules move to a new `AGENTS.md`.
  (#8)

## [2026-09-26]

### Fixed

- The Rust proxy answered 500 on every proxied route, because it tried to add
  CORS headers to the runtime's immutable response headers. It now copies
  status, headers and body into a new response. Its origin also moved from the
  apex (which was becoming the static site) to the mzizi-registry Worker. (#6)
- The proxy no longer forwards the origin's `Content-Encoding` and
  `Content-Length` on a body it has already decompressed. (#7)

## [2026-09-11]

### Added

- `CONTRIBUTING.md`, `SECURITY.md` and `CODE_OF_CONDUCT.md` (Contributor
  Covenant 2.1). (#2)
- The org lint gate (`lint / actionlint`, `lint / JSON validity`,
  `lint / prettier`, `lint / markdownlint`, `lint / yamllint`) and its config
  files, later brought in line with the current org canon. (#3, #5)

### Fixed

- The README no longer says ported routes read Supabase: the registry's data
  is its files. It also says api.mzizi.dev was answered by the registry's own
  Worker, not this one, at the time. The origin repository is named as
  mzizi-dev/mzizi-registry, not mzizi-dev/mzizi (the language). (#2, #4)

## [2026-09-09]

### Added

- The first version: a `workers-rs` Worker for api.mzizi.dev that answered
  `/v1/health` itself, forwarded every other read-only `/v1` route to the
  registry, and answered 405 to anything but GET. It was replaced by the Hono
  Worker on 2026-09-29.

### Fixed

- `worker build` now uses a `worker-build` version that matches the `worker`
  0.8 library, and the release profile strips only debug info, so wasm-bindgen
  can generate its catch wrappers. (#1)
