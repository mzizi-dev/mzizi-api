/**
 * Offline checks of the Worker against its bundled data. The live contract is
 * held by `npm run parity`; these catch a broken build or routing regression in
 * CI without touching the network. Requires `npm run build:data` first.
 */
import { describe, expect, it } from "vite-plus/test";
import app from "../src/index";
import { components } from "../src/data";
import { search } from "../src/search";

const get = (path: string, init?: RequestInit) => app.request(path, init);

describe("discovery and health", () => {
  it("serves the discovery document at /v1 and /api/v1", async () => {
    for (const path of ["/v1", "/api/v1"]) {
      const res = await get(path);
      expect(res.status).toBe(200);
      const body = (await res.json()) as {
        name: string;
        data: unknown;
        resources: Record<string, unknown>;
      };
      expect(body.name).toBe("Mzizi API");
      expect(Object.keys(body.resources)).toContain("architecture");
      // Files are the data layer; there is no database block, and Mzizi, not
      // Nyuchi, is named as the operator.
      expect(body).not.toHaveProperty("database");
      expect(body.data).toEqual({
        source: "files",
        repository: "https://github.com/mzizi-dev/mzizi-registry",
        components: components.length,
      });
      expect(JSON.stringify(body)).not.toMatch(
        /operated and developed by Nyuchi|served from database/i,
      );
    }
  });

  it("health is 200 and uncached", async () => {
    const res = await get("/v1/health");
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-cache, no-store");
    expect(res.headers.get("x-mzizi-source")).toMatch(
      /^mzizi-api-gateway; registry=[0-9a-f]{12}$/,
    );
  });
});

describe("registry", () => {
  it("indexes every bundled component, with shadcn keys first", async () => {
    const res = await get("/v1/ui");
    const body = (await res.json()) as {
      items: unknown[];
      meta: { registryTotal: number };
    };
    expect(Object.keys(body).slice(0, 4)).toEqual([
      "$schema",
      "name",
      "homepage",
      "items",
    ]);
    expect(body.items.length).toBe(components.length);
    expect(body.meta.registryTotal).toBe(components.length);
    expect(res.headers.get("cache-control")).toBe(
      "public, max-age=3600, s-maxage=86400",
    );
  });

  it("filters and pages without a 400 on bad input", async () => {
    const body = (await (
      await get("/v1/ui?node=2&limit=3&offset=1")
    ).json()) as {
      items: Array<{ node: number }>;
      meta: { limit: number; offset: number };
    };
    expect(body.items.length).toBeLessThanOrEqual(3);
    expect(body.items.every((i) => i.node === 2)).toBe(true);
    expect((await get("/v1/ui?limit=abc")).status).toBe(200);
  });

  it("serves an installable item with its source", async () => {
    const body = (await (await get("/v1/ui/button")).json()) as {
      files: Array<{ content: string }>;
    };
    expect(body.files).toHaveLength(1);
    expect(body.files[0].content.length).toBeGreaterThan(100);
  });

  it("404s an unknown component", async () => {
    const res = await get("/v1/ui/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.headers.get("cache-control")).toBe(
      "private, no-cache, no-store, max-age=0, must-revalidate",
    );
  });

  it("308s a renamed component, keeping sub-path and query", async () => {
    const res = await get("/v1/ui/nyuchi-a11y/docs?x=1");
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe("/v1/ui/mzizi-a11y/docs?x=1");
    const api = await get("/api/v1/rs/nyuchi-a11y");
    expect(api.headers.get("location")).toBe("/api/v1/rs/mzizi-a11y");
  });

  type RsItem = {
    crate: { name: string; registry: string; git: string };
    files: Array<{ path: string; type: string; content: string }>;
  };

  it("serves a Roots brand component's Rust, naming the crate that compiles it", async () => {
    const res = await get("/v1/rs/mzizi-meta-tile");
    expect(res.status).toBe(200);
    const body = (await res.json()) as RsItem;
    expect(body).not.toHaveProperty("target");
    expect(body.crate).toEqual({
      name: "mzizi-brand",
      registry: "crates.io",
      git: "https://github.com/mzizi-dev/mzizi-registry",
    });
    expect(body.files[0].path).toBe(
      "components/registry/n3-brand/mzizi-meta-tile.rs",
    );
    expect(body.files[0].content.length).toBeGreaterThan(0);
  });

  it("names the crate that compiles each part, not mzizi-ui for everything", async () => {
    // By part, not by directory: a part keeps its crate when it changes node.
    for (const [name, crate] of [
      ["button", "mzizi-ui"],
      ["mzizi-success-screen", "mzizi-brand"],
      ["mzizi-bottom-nav", "mzizi-shell"],
    ] as const) {
      const res = await get(`/v1/rs/${name}`);
      expect(res.status).toBe(200);
      expect(((await res.json()) as RsItem).crate.name, name).toBe(crate);
    }
    for (const c of components.filter((c) => c.rsPath))
      expect((await get(`/v1/rs/${c.name}`)).status, c.name).toBe(200);
  });

  it("404s /v1/rs for a component with no Rust source", async () => {
    const tsxOnly = components.find((c) => !c.rsPath)!;
    const res = await get(`/v1/rs/${tsxOnly.name}`);
    expect(res.status).toBe(404);
    expect(((await res.json()) as { error: string }).error).toBe(
      `"${tsxOnly.name}" has no Rust implementation`,
    );
  });
});

describe("/v1/astro (mzizi-registry#397)", () => {
  type AstroItem = {
    name: string;
    type: string;
    target: string;
    dependencies: string[];
    registryDependencies: string[];
    files: Array<{
      path: string;
      type: string;
      target: string;
      content: string;
      encoding?: string;
    }>;
  };

  it("serves a component's pure .astro, with its flat imports as /v1/astro dependencies", async () => {
    const res = await get("/v1/astro/app-data-table");
    expect(res.status).toBe(200);
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
    const body = (await res.json()) as AstroItem;
    expect(body.target).toBe("astro");
    expect(body.type).toBe("registry:astro");
    expect(body.files[0].path).toMatch(
      /^components\/registry\/n\d+-[a-z]+\/app-data-table\.astro$/,
    );
    expect(body.files[0].target).toBe(
      "src/components/mzizi/app-data-table.astro",
    );
    expect(body.dependencies).not.toContain("react");
    for (const url of body.registryDependencies) {
      expect(url).toMatch(/^https:\/\/api\.mzizi\.dev\/v1\/astro\/[a-z0-9-]+$/);
    }
  });

  it("resolves every dependency of every Astro document", async () => {
    const list = (await (await get("/v1/astro")).json()) as {
      components: { name: string }[];
    };
    expect(list.components.length).toBeGreaterThan(40);
    const names = new Set(list.components.map((c) => c.name));
    for (const { name } of list.components) {
      const body = (await (await get(`/v1/astro/${name}`)).json()) as AstroItem;
      for (const url of body.registryDependencies) {
        expect(names.has(url.split("/").at(-1)!), `${name} -> ${url}`).toBe(
          true,
        );
      }
    }
  });

  it("ships a brand mark's images beside it, base64", async () => {
    const body = (await (
      await get("/v1/astro/app-brand-mark")
    ).json()) as AstroItem;
    const assets = body.files.filter((f) => f.type === "registry:asset");
    // Nyuchi's pair, since mzizi-registry#459 Mukoko's, and since registry
    // v4.12.0 Kweli's (light and dark each), and since v4.56.0 Bundu's and
    // Bundu Family's.
    expect(assets.length).toBe(10);
    for (const a of assets) expect(a.encoding).toBe("base64");
  });

  it("404s a component with no Astro implementation, and an unknown name", async () => {
    const tsxOnly = await get("/v1/astro/accordion");
    expect(tsxOnly.status).toBe(404);
    expect(((await tsxOnly.json()) as { error: string }).error).toBe(
      '"accordion" has no Astro implementation',
    );
    expect((await get("/v1/astro/does-not-exist")).status).toBe(404);
  });
});

describe("file-backed routes", () => {
  it("serves component docs from the registry's meta block", async () => {
    const res = await get("/v1/ui/button/docs");
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe(
      "public, max-age=3600, s-maxage=86400",
    );
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
    const body = (await res.json()) as {
      name: string;
      docs: { component_name: string; use_cases: string[]; a11y: string[] };
      demo: { has_demo: boolean } | null;
    };
    expect(Object.keys(body)).toEqual([
      "name",
      "description",
      "node",
      "nodeLabel",
      "owner",
      "collection",
      "docs",
      "demo",
    ]);
    const button = components.find((c) => c.name === "button")!;
    expect(body).toMatchObject({
      name: "button",
      description: button.description,
      node: button.node,
      nodeLabel: button.nodeLabel,
      owner: button.meta?.owner,
      collection: button.meta?.collection,
    });
    expect(body.docs.component_name).toBe("button");
    expect(body.docs.use_cases.length).toBeGreaterThan(0);
    expect(body.docs.a11y.length).toBeGreaterThan(0);
    expect(body.demo?.has_demo).toBe(true);
    // Never the retired axis model, under any name.
    expect(body).not.toHaveProperty("layer");
  });

  it("serves docs for every component, including data items", async () => {
    for (const c of components) {
      const res = await get(`/v1/ui/${c.name}/docs`);
      expect(res.status, c.name).toBe(200);
    }
    const tokens = (await (await get("/v1/ui/mzizi-tokens/docs")).json()) as {
      docs: { component_name: string };
    };
    expect(tokens.docs.component_name).toBe("mzizi-tokens");
  });

  it("404s docs for an unknown component, uncached", async () => {
    const res = await get("/v1/ui/does-not-exist/docs");
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({
      error: 'Component "does-not-exist" not found',
    });
    expect(res.headers.get("cache-control")).toBe(
      "private, no-cache, no-store, max-age=0, must-revalidate",
    );
  });

  it("keeps version history at 503, saying the console owns it", async () => {
    for (const path of [
      "/v1/ui/button/versions",
      "/api/v1/ui/button/versions",
    ]) {
      const res = await get(path);
      expect(res.status).toBe(503);
      expect(res.headers.get("access-control-allow-origin")).toBe("*");
      const body = (await res.json()) as { error: string; message: string };
      expect(body.error).toBe("Version history is not served by this API");
      expect(body.message).toMatch(/Mzizi console/);
      expect(body.message).not.toMatch(/Database not configured/);
    }
  });

  it("searches names and descriptions, case-insensitively", async () => {
    const res = await get("/v1/search?q=%20BUTTON%20");
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe(
      "public, max-age=300, s-maxage=3600",
    );
    expect(res.headers.get("deprecation")).toBeNull();
    const body = (await res.json()) as {
      data: Array<Record<string, unknown>>;
      meta: Record<string, unknown>;
    };
    expect(body.meta).toEqual({
      total: body.data.length,
      query: "BUTTON",
      node: null,
      category: null,
    });
    const names = body.data.map((d) => d.name);
    expect(names).toContain("button");
    const expected = components
      .filter(
        (c) =>
          c.name.toLowerCase().includes("button") ||
          (c.description ?? "").toLowerCase().includes("button"),
      )
      .map((c) => c.name);
    expect(names).toEqual(expected);
    // Each hit carries the fields registry items have.
    const button = body.data.find((d) => d.name === "button");
    // `family` comes with registry version 5.
    expect(Object.keys(button!).filter((k) => k !== "family")).toEqual([
      "name",
      "type",
      "title",
      "description",
      "categories",
      "node",
      "nodeLabel",
    ]);
    expect(button!.type).toBe("registry:ui");
    expect(typeof button!.node).toBe("number");
  });

  it("answers the registry handler's 400 without a query", async () => {
    for (const path of [
      "/v1/search",
      "/v1/search?q=%20%20",
      "/v1/search?node=",
      "/v1/search?layer=",
    ]) {
      const res = await get(path);
      expect(res.status, path).toBe(400);
      expect(await res.json()).toEqual({
        error: "At least one of q, node, or category is required",
      });
    }
  });

  it("filters on node and categories, combined", async () => {
    const onNode2 = components.filter((c) => c.node === 2).map((c) => c.name);
    expect(onNode2.length).toBeGreaterThan(0);
    const res = await get("/v1/search?node=2");
    expect(res.headers.get("deprecation")).toBeNull();
    const node = (await res.json()) as {
      data: Array<{ name: string; node: number }>;
      meta: Record<string, unknown>;
    };
    expect(node.data.map((d) => d.name)).toEqual(onNode2);
    expect(node.meta).toEqual({
      total: onNode2.length,
      query: null,
      node: "2",
      category: null,
    });

    const category = components[0].categories?.[0];
    expect(category).toBeDefined();
    const both = (await (
      await get(`/api/v1/search?q=a&node=2&category=${category}`)
    ).json()) as {
      data: Array<{ name: string; node: number; categories: string[] }>;
      meta: Record<string, unknown>;
    };
    const want = components
      .filter(
        (c) =>
          c.node === 2 &&
          (c.categories ?? []).includes(category!) &&
          (c.name.includes("a") ||
            (c.description ?? "").toLowerCase().includes("a")),
      )
      .map((c) => c.name);
    expect(both.data.map((d) => d.name)).toEqual(want);
    expect(both.meta).toMatchObject({ query: "a", node: "2", category });
  });

  it("keeps ?layer= as a deprecated alias of ?node=", async () => {
    const node = (await (await get("/v1/search?node=2")).json()) as {
      data: unknown[];
    };
    const res = await get("/v1/search?layer=2");
    expect(res.status).toBe(200);
    expect(res.headers.get("deprecation")).toBe("true");
    const layer = (await res.json()) as {
      data: unknown[];
      meta: Record<string, unknown>;
    };
    expect(layer.data).toEqual(node.data);
    expect(layer.meta.node).toBe("2");
    expect(layer.meta.deprecation).toMatch(/deprecated alias of `node`/);
    expect(layer.meta).not.toHaveProperty("layer");

    // `node` wins, and then there is no deprecation notice.
    const res2 = await get("/v1/search?layer=3&node=2");
    expect(res2.headers.get("deprecation")).toBeNull();
    const both = (await res2.json()) as {
      data: unknown[];
      meta: Record<string, unknown>;
    };
    expect(both.data).toEqual(node.data);
    expect(both.meta).not.toHaveProperty("deprecation");
  });

  it("finds a retired node's parts, and a family, wherever they are now", () => {
    const items = [
      { name: "profile", node: 3, formerNode: 13, family: "account" },
      { name: "sign-in", node: 6, family: "account" },
      { name: "invoice", node: 3, family: "commerce" },
      { name: "older", node: 3 },
    ];
    const ask = (query: string) => {
      const answer = search(items, new URLSearchParams(query));
      if (answer.status !== 200) throw new Error(`${query}: ${answer.status}`);
      return answer.body;
    };
    const names = (query: string) => ask(query).data.map((d) => d.name);
    expect(names("node=13")).toEqual(["profile"]);
    expect(names("node=3")).toEqual(["profile", "invoice", "older"]);
    expect(names("family=account")).toEqual(["profile", "sign-in"]);
    expect(names("family=account&node=3")).toEqual(["profile"]);
    expect(names("q=in&family=commerce")).toEqual(["invoice"]);
    expect(names("family=nope")).toEqual([]);
    expect(ask("family=account").meta).toMatchObject({ family: "account" });
    expect(ask("node=3").meta).not.toHaveProperty("family");
    expect(ask("node=13").data[0]).not.toHaveProperty("formerNode");
  });

  it("lists a family and a retired node on /v1/ui", async () => {
    const list = async (query: string) =>
      (await (await get(`/v1/ui?${query}`)).json()) as {
        items: Array<{ name: string }>;
        meta: { filters: Record<string, unknown> };
      };
    for (const node of [9, 13]) {
      const want = components.filter(
        (c) => c.node === node || c.formerNode === node,
      );
      expect(want.length, `node ${node}`).toBeGreaterThan(0);
      expect((await list(`node=${node}`)).items.map((i) => i.name)).toEqual(
        want.map((c) => c.name),
      );
    }
    const commerce = await list("family=commerce");
    expect(commerce.items.map((i) => i.name)).toEqual(
      components.filter((c) => c.family === "commerce").map((c) => c.name),
    );
    expect(commerce.meta.filters).toHaveProperty("family", "commerce");
    expect((await list("node=2")).meta.filters).not.toHaveProperty("family");
  });

  it("serves an AI instruction set by name and by target", async () => {
    const list = (await (await get("/v1/ai/instructions")).json()) as {
      data: Array<{ name: string; target: string }>;
    };
    expect(list.data.length).toBeGreaterThan(0);
    for (const { name, target } of list.data) {
      for (const key of [name, target]) {
        const res = await get(`/v1/ai/instructions/${key}`);
        expect(res.status, key).toBe(200);
        expect(res.headers.get("cache-control")).toBe(
          "public, max-age=300, s-maxage=3600",
        );
        const body = (await res.json()) as {
          name: string;
          target: string;
          instruction_text: string;
        };
        expect(body.name).toBe(name);
        expect(body.target).toBe(target);
        expect(body.instruction_text.length).toBeGreaterThan(100);
      }
    }
  });

  it("404s an unknown AI instruction set", async () => {
    for (const key of ["nope", "claude", "__proto__", "constructor"]) {
      const res = await get(`/v1/ai/instructions/${key}`);
      expect(res.status, key).toBe(404);
      expect(await res.json()).toEqual({
        error: `AI instruction "${key}" not found`,
      });
    }
  });
});

describe("architecture and content", () => {
  it("serves the helix: 8 nodes, 5 rungs, 6 strands", async () => {
    const body = (await (await get("/v1/architecture")).json()) as {
      meta: { node_count: number; rung_count: number; strand_count: number };
    };
    expect([
      body.meta.node_count,
      body.meta.rung_count,
      body.meta.strand_count,
    ]).toEqual([8, 5, 6]);
  });

  it("validates node numbers", async () => {
    expect((await get("/v1/architecture/nodes/1")).status).toBe(200);
    expect((await get("/v1/architecture/nodes/0")).status).toBe(400);
    expect((await get("/v1/architecture/nodes/01")).status).toBe(400);
    expect((await get("/v1/architecture/nodes/9999")).status).toBe(404);
  });

  it("serves 21 colour families on /v1/brand", async () => {
    const body = (await (await get("/v1/brand")).json()) as Record<
      string,
      unknown[]
    >;
    expect(
      body.minerals.length + body.heritage.length + body.experimental.length,
    ).toBe(21);
  });

  // Spacing floor, registry v4.45.0 (owner 2026-11-19): BUNDU_FLOOR.spacing
  // = insetPx 14, controlGapPx 9, labelGapPx/itemGapPx 7, leadingBody 1.5
  // (controlGapPx was 7 before v4.45.0). Typed out from the owner's floor,
  // not read back from src/data.
  it("serves each brand's mark as a picture", async () => {
    for (const brand of ["nyuchi", "mukoko", "kweli", "bundu", "bundu-family"])
      for (const theme of ["light", "dark"]) {
        const res = await get(`/v1/brand/marks/${brand}-${theme}.png`);
        expect(res.status, `${brand}-${theme}`).toBe(200);
        expect(res.headers.get("content-type")).toBe("image/png");
        const bytes = new Uint8Array(await res.arrayBuffer());
        expect([...bytes.slice(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]);
      }
    for (const file of ["mukoko.png", "-light.png", "gone-dark.png"])
      expect((await get(`/v1/brand/marks/${file}`)).status, file).toBe(404);
  });

  it("serves the spacing floor on /v1/brand's accessibility block", async () => {
    const body = (await (await get("/v1/brand")).json()) as {
      accessibility: Record<string, unknown>;
    };
    expect(body.accessibility).toMatchObject({
      minInset: 14,
      minControlGap: 9,
      minLabelGap: 7,
      minItemGap: 7,
      minBodyLeading: 1.5,
    });
  });

  it("serves the spacing floor custom properties in mzizi-tokens-globals", async () => {
    const res = await get("/v1/ui/mzizi-tokens-globals");
    expect(res.status).toBe(200);
    const text = await res.text();
    // 0.875rem is 14px and 0.4375rem is 7px at the 16px root.
    const css = JSON.parse(text).files[0].content as string;
    expect(css).toMatch(/--inset-floor:\s*0\.875rem/);
    expect(css).toMatch(/--gap-floor:\s*0\.4375rem/);
    expect(css).toMatch(/--leading-floor:\s*1\.5/);
  });

  // Reference values, typed out from the pinned registry (efb5f3a, v4.23.0, unchanged by v4.24.0; the text tier moved with the 7:1 floor, mzizi-registry#610):
  // `--{mineral,heritage,exp}-<name>-text` in the `:root` (light) and
  // `[data-theme="dark"]` blocks of
  // components/registry/n1-tokens/mzizi-tokens-globals.css, and the rest from
  // lib/tokens/palette.source.ts. Independent of src/data on purpose: a test
  // that read brand.json back would pass on whatever the build produced.
  const TEXT: Record<string, Record<string, [string, string]>> = {
    minerals: {
      cobalt: ["#0047AB", "#86DCFF"],
      sodalite: ["#283593", "#C6CFFF"],
      terracotta: ["#7B3F23", "#EBCCA3"],
    },
    heritage: {
      hematite: ["#3E515A", "#C9D2D7"],
      savanna: ["#614C12", "#EBCF7D"],
      kalahari: ["#564E3B", "#E8D9B5"],
    },
    experimental: {
      storm: ["#274AA1", "#C4D1F1"],
      ember: ["#803B1F", "#EEC9BA"],
      protea: ["#8F2361", "#F1C4DD"],
    },
  };
  const KEYS: Record<string, string[]> = {
    minerals: [
      "name",
      "role",
      "family",
      "hex",
      "lightHex",
      "darkHex",
      "containerLight",
      "containerDark",
      "onContainerLight",
      "onContainerDark",
      "textLight",
      "textDark",
      "cssVar",
      "sortOrder",
      "origin",
      "symbolism",
      "usage",
    ],
    heritage: [
      "name",
      "hex",
      "lightHex",
      "darkHex",
      "textLight",
      "textDark",
      "cssVar",
      "origin",
      "symbolism",
      "usage",
    ],
    experimental: [
      "name",
      "hex",
      "lightHex",
      "darkHex",
      "containerLight",
      "containerDark",
      "onContainerLight",
      "onContainerDark",
      "textLight",
      "textDark",
      "uiLight",
      "uiDark",
      "cssVar",
      "heptagonIndex",
    ],
  };

  it("serves a -text pair on every one of the 21 colour families (mzizi-registry#316)", async () => {
    const body = (await (await get("/v1/brand")).json()) as Record<
      string,
      Record<string, unknown>[]
    >;
    for (const family of ["minerals", "heritage", "experimental"]) {
      expect(body[family]).toHaveLength(7);
      for (const row of body[family]) {
        expect(Object.keys(row), `${family}/${String(row.name)}`).toEqual(
          KEYS[family],
        );
        expect(row.textLight).toMatch(/^#[0-9A-F]{6}$/);
        expect(row.textDark).toMatch(/^#[0-9A-F]{6}$/);
      }
      const byName = Object.fromEntries(body[family].map((r) => [r.name, r]));
      for (const [name, [light, dark]] of Object.entries(TEXT[family])) {
        expect(byName[name], `${family}/${name}`).toMatchObject({
          textLight: light,
          textDark: dark,
        });
      }
    }
  });

  it("serves each mineral's full palette record and keeps `hex` (mzizi-registry#316)", async () => {
    const body = (await (await get("/v1/brand")).json()) as {
      minerals: Record<string, unknown>[];
    };
    const byName = Object.fromEntries(body.minerals.map((m) => [m.name, m]));
    // Every field, typed out: the text a consumer could not find before is
    // `onContainer*` (text on the container) and `text*` (text on --base).
    expect(byName.sodalite).toEqual({
      name: "sodalite",
      role: "Intelligence",
      family: "deep-earth",
      hex: "#283593",
      lightHex: "#283593",
      darkHex: "#3D5AFE",
      containerLight: "#E8EAF6",
      containerDark: "#0D1442",
      onContainerLight: "#141A5C",
      onContainerDark: "#C5CAE9",
      textLight: "#283593",
      textDark: "#C6CFFF",
      cssVar: "--color-sodalite",
      sortOrder: 5,
      origin: "Kunene River, Namibia & South Africa",
      symbolism: "Intelligence, depth, reasoning",
      usage: "AI/Shamwari surfaces, deep-reasoning states",
    });
    // `hex` keeps its documented per-mineral value (brand.source.ts
    // `mineralApiHex`): light for cobalt, dark for tanzanite.
    expect(byName.cobalt.hex).toBe("#0047AB");
    expect(byName.tanzanite.hex).toBe("#B388FF");
  });

  it("serves the heritage and experimental text pairs beside their existing values", async () => {
    const body = (await (await get("/v1/brand")).json()) as Record<
      string,
      Record<string, unknown>[]
    >;
    expect(body.heritage.find((h) => h.name === "hematite")).toMatchObject({
      hex: "#90A4AE",
      lightHex: "#546E7A",
      darkHex: "#90A4AE",
      textLight: "#3E515A",
      textDark: "#C9D2D7",
      cssVar: "--color-hematite",
    });
    expect(body.experimental.find((e) => e.name === "storm")).toMatchObject({
      hex: "#7E9BE0",
      lightHex: "#284CA6",
      darkHex: "#7E9BE0",
      containerLight: "#DBE0EB",
      containerDark: "#212735",
      onContainerLight: "#1A409B",
      onContainerDark: "#99B2EE",
      textLight: "#274AA1",
      textDark: "#C4D1F1",
      uiLight: "#577BD6",
      uiDark: "#426CD1",
      heptagonIndex: 4,
    });
  });

  it("projects a brand's accent family only on the rows that carry one", async () => {
    const body = (await (await get("/v1/brand")).json()) as {
      ecosystem: { name: string; mineral: string; accent?: string }[];
    };
    const circles = body.ecosystem.find((b) => b.name === "circles");
    expect(circles).toMatchObject({
      mineral: "tanzanite",
      accent: "terracotta",
    });
    expect(body.ecosystem.find((b) => b.name === "news")).not.toHaveProperty(
      "accent",
    );
  });

  it("keeps retired routes at 410", async () => {
    for (const path of [
      "/v1/architecture/axes",
      "/v1/architecture/frontend/axes",
      "/v1/architecture/frontend/layers",
      "/v1/architecture/layers/3",
      "/v1/docs",
      "/v1/docs/introduction",
    ]) {
      expect((await get(path)).status).toBe(410);
    }
  });
});

describe("HTTP behaviour", () => {
  it("is read-only: 405 for writes, 204 + Allow for OPTIONS", async () => {
    expect((await get("/v1/ui", { method: "POST" })).status).toBe(405);
    expect((await get("/v1/ui/button", { method: "DELETE" })).status).toBe(405);
    const opt = await get("/v1/ui", { method: "OPTIONS" });
    expect(opt.status).toBe(204);
    expect(opt.headers.get("allow")).toBe("GET, HEAD, OPTIONS");
  });

  it("adds Next's /api/* CORS headers only on the /api spelling", async () => {
    const api = await get("/api/v1/health");
    expect(api.headers.get("access-control-allow-methods")).toBe(
      "GET, POST, DELETE, OPTIONS",
    );
    expect(
      (await get("/v1/health")).headers.get("access-control-allow-methods"),
    ).toBeNull();
  });

  it("sends the security headers", async () => {
    const res = await get("/v1/brand");
    expect(res.headers.get("x-frame-options")).toBe("SAMEORIGIN");
    expect(res.headers.get("strict-transport-security")).toContain(
      "max-age=63072000",
    );
  });

  it("strips a trailing slash with a 308", async () => {
    const res = await get("/v1/ui/");
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe("/v1/ui");
    // A path of only slashes must not redirect to an empty Location.
    expect((await get("//")).headers.get("location")).toBe("/");
  });

  it("collapses repeated slashes instead of redirecting off-site", async () => {
    // What api.mzizi.dev answers today for each of these.
    const cases: Array<[string, string]> = [
      ["//evil.com/", "/evil.com/"],
      ["/\\evil.com/", "/evil.com/"],
      ["///evil.com/", "/evil.com/"],
      ["//v1/ui", "/v1/ui"],
      ["/v1//ui?x=1", "/v1/ui?x=1"],
    ];
    for (const [path, location] of cases) {
      const res = await get(`https://api.mzizi.dev${path}`);
      expect(res.status, path).toBe(308);
      expect(res.headers.get("location"), path).toBe(location);
    }
  });

  it("publishes security.txt with the owner-chosen contact", async () => {
    const text = await (await get("/.well-known/security.txt")).text();
    expect(text).toContain("Contact: mailto:security@nyuchi.com");
    expect(text).toMatch(/^Expires: \d{4}-/m);
  });

  it("serves the OpenAPI document", async () => {
    const res = await get("/openapi");
    expect(res.headers.get("content-type")).toBe(
      "application/yaml; charset=utf-8",
    );
    expect(await res.text()).toMatch(/^openapi: /m);
  });
});

describe("/v1/ui/{name} resolves every name /v1/ui lists", () => {
  // The API contract: a name the index lists must resolve. Registry v4.18.0
  // listed four PNG-only kweli icons whose /v1/ui/{name} answered 404, which
  // broke every mzizi-site build that walks the index.
  it("answers 200 for every listed name", async () => {
    const index = (await (await get("/v1/ui?limit=10000")).json()) as {
      items: Array<{ name: string }>;
      meta: { total: number };
    };
    expect(index.items.length).toBe(index.meta.total);
    expect(index.items.length).toBe(components.length);
    const failures: string[] = [];
    for (const { name } of index.items) {
      const res = await get(`/v1/ui/${name}`);
      if (res.status !== 200) failures.push(`${name} → ${res.status}`);
    }
    expect(failures).toEqual([]);
  });

  it("ships a binary-only item's files as base64 with their MIME type", async () => {
    const res = await get("/v1/ui/kweli-icon-512");
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      name: string;
      files: Array<{
        path: string;
        target?: string;
        content: string;
        encoding?: string;
        mime?: string;
      }>;
    };
    expect(body.name).toBe("kweli-icon-512");
    expect(body.files).toHaveLength(1);
    const [file] = body.files;
    expect(file?.encoding).toBe("base64");
    expect(file?.mime).toBe("image/png");
    expect(file?.target).toBe("public/icons/kweli-icon-512.png");
    // A PNG starts with \x89PNG.
    const head = atob(file?.content ?? "").slice(0, 4);
    expect(head).toBe("\x89PNG");
  });
});

describe("/v1/skills serves the pinned skills bundle", () => {
  it("lists the 12 skills of @nyuchi/mzizi-skills 0.33.0, including the three added at 4.26.0", async () => {
    const res = await get("/v1/skills");
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      meta: { count: number; version: string };
      data: Array<{ name: string }>;
    };
    expect(body.meta).toMatchObject({ count: 12, version: "0.33.0" });
    expect(body.data).toHaveLength(12);
    const names = body.data.map((s) => s.name);
    for (const added of ["ship-release", "registry-propagation", "pr-gates"]) {
      expect(names).toContain(added);
    }
  });
});

describe("engineering constraints", () => {
  it("serves the seven, in order, each with its check and its versions", async () => {
    const res = await get("/v1/engineering-constraints");
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      "@type": string;
      itemListElement: Array<Record<string, unknown>>;
    };
    expect(body["@type"]).toBe("ItemList");
    expect(body.itemListElement.map((r) => r.sortOrder)).toEqual([
      1, 2, 3, 4, 5, 6, 7,
    ]);
    for (const row of body.itemListElement) {
      expect(row.title).toBeTruthy();
      expect(row.check).toBeTruthy();
      expect(Array.isArray(row.principles)).toBe(true);
      expect(row.version).toEqual(expect.any(Number));
      expect(row.doctrineVersion).toMatch(/^\d+\.\d+\.\d+$/);
    }
  });
});
