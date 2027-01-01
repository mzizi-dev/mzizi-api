/** Reject names that would collide in the upstream renderer's bare-name maps. */
export function assertUniqueFamilyNames(
  sections: readonly {
    prefix: string;
    rows: readonly { name: string }[];
  }[],
): void {
  const seen = new Map<string, string>();
  for (const section of sections) {
    for (const { name } of section.rows) {
      const id = `${section.prefix}-${name}`;
      const previous = seen.get(name);
      if (previous !== undefined)
        throw new Error(
          `extract: duplicate colour family name "${name}" (${previous}, ${id})`,
        );
      seen.set(name, id);
    }
  }
}

/** The complete generated output must match the committed stylesheet. */
export function assertGeneratedCss(committed: string, generated: string): void {
  if (committed === generated) return;
  let at = 0;
  while (
    at < committed.length &&
    at < generated.length &&
    committed[at] === generated[at]
  )
    at++;
  const line = generated.slice(0, at).split("\n").length;
  throw new Error(
    `extract: mzizi-tokens-globals.css differs from renderGlobalsCss() at line ${line}; regenerate the pinned registry stylesheet`,
  );
}
