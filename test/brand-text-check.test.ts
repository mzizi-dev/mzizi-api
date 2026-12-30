import { describe, expect, it } from "vite-plus/test";
import {
  assertGeneratedCss,
  assertUniqueFamilyNames,
} from "../scripts/brand-text-check";

describe("brand text extraction gates", () => {
  const complete =
    ':root {\n  --mineral-blue-2-text: #123456;\n}\n[data-theme="dark"] {\n  --mineral-blue-2-text: #ffffff;\n}\n';
  it("accepts only the exact complete generated stylesheet", () => {
    expect(() => assertGeneratedCss(complete, complete)).not.toThrow();
    for (const bad of [
      complete.replace("\n}", ""),
      complete.replace("#ffffff", "#eeeeee"),
      complete.replace("#123456", "#123"),
      complete.replace(":root", ":root, .light"),
      complete.replaceAll("\n", "\r\n"),
      complete + "\n/* unexpected content */",
    ]) {
      expect(() => assertGeneratedCss(bad, complete)).toThrow(
        /differs from renderGlobalsCss\(\) at line/,
      );
    }
  });
  it("rejects name collisions before the renderer can overwrite rows", () => {
    expect(() =>
      assertUniqueFamilyNames([
        { prefix: "mineral", rows: [{ name: "blue-2" }] },
        { prefix: "heritage", rows: [{ name: "blue-2" }] },
      ]),
    ).toThrow(/mineral-blue-2, heritage-blue-2/);
    expect(() =>
      assertUniqueFamilyNames([
        { prefix: "mineral", rows: [{ name: "blue-2" }, { name: "blue-2" }] },
      ]),
    ).toThrow(/duplicate colour family/);
    expect(() =>
      assertUniqueFamilyNames([
        { prefix: "mineral", rows: [{ name: "blue-2" }] },
        { prefix: "heritage", rows: [{ name: "blue-3" }] },
      ]),
    ).not.toThrow();
  });
});
