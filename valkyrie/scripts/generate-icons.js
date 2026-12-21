#!/usr/bin/env node

// Generates the icon modules from the (SVGO-optimized) SVG files in icons/:
// - src/icons/<name>.ts: one module per icon, published as @sippy-platform/valkyrie/icons/<name>
// - src/types.ts: the icon types, including the union of all icon names
// - src/ValkyrieIcons.ts: re-exports every icon for the main entry
// - src/set.ts: valkyrieSet, published as @sippy-platform/valkyrie/set
// `pnpm icons:ts` formats the output afterwards, so regenerating only changes the files of icons that changed.

import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import picocolors from "picocolors";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const iconsDir = join(root, "icons");
const srcDir = join(root, "src");
const iconModulesDir = join(srcDir, "icons");

/** "arrow-up" -> "viArrowUp" */
const toConstName = (slug) =>
  `vi${slug
    .split("-")
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join("")}`;

// Every icon is drawn on the same canvas; the React component renders this <svg> element itself
const SVG_OPEN = '<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 16 16">';
const SVG_CLOSE = "</svg>";

function parsePaths(file, svg) {
  if (!svg.startsWith(SVG_OPEN) || !svg.endsWith(SVG_CLOSE)) {
    throw new Error(`Icon "${file}" must start with ${SVG_OPEN} (run \`pnpm icons:clean\` first).`);
  }

  const body = svg.slice(SVG_OPEN.length, -SVG_CLOSE.length);
  const paths = [];
  const pathPattern = /<path((?: [a-z-]+="[^"]*")+)\/>/y;
  let match;
  let end = 0;

  while ((match = pathPattern.exec(body))) {
    end = pathPattern.lastIndex;
    const attributes = Object.fromEntries(
      [...match[1].matchAll(/ ([a-z-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value]),
    );
    const { d, "fill-rule": fillRule, ...rest } = attributes;

    if (!d || Object.keys(rest).length > 0 || (fillRule !== undefined && fillRule !== "evenodd")) {
      throw new Error(`Icon "${file}" has a <path> with unsupported attributes: ${match[0]}`);
    }

    paths.push(fillRule ? { d, fillRule } : { d });
  }

  // A failed sticky match resets lastIndex, so compare against the end of the last successful match
  if (end !== body.length || paths.length === 0) {
    throw new Error(`Icon "${file}" may only contain <path> elements.`);
  }

  return paths;
}

async function main() {
  console.time(picocolors.cyan("Icon generation finished"));

  // Plain code-unit order on the full file name, so "table-min.svg" sorts before "table.svg"
  const files = (await readdir(iconsDir)).filter((file) => file.endsWith(".svg")).sort();

  const icons = await Promise.all(
    files.map(async (file) => {
      const slug = basename(file, ".svg");

      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
        throw new Error(`Invalid icon file name "${file}": use lowercase letters, digits and dashes only.`);
      }

      const svg = (await readFile(join(iconsDir, file), "utf8")).trim();

      return { slug, constName: toConstName(slug), name: slug, paths: parsePaths(file, svg) };
    }),
  );

  const header = "// Generated file, run `pnpm icons`";
  const writeModule = (path, lines) => writeFile(path, `${[header, ...lines].join("\n")}\n`);

  // Start from an empty folder, so icons that were removed or renamed don't leave their module behind
  await rm(iconModulesDir, { recursive: true, force: true });
  await mkdir(iconModulesDir);

  await Promise.all(
    icons.map(({ slug, constName, name, paths }) =>
      writeModule(join(iconModulesDir, `${slug}.ts`), [
        'import type { IValkyriePath } from "../types.js";',
        `export const ${constName}: {`,
        `  readonly name: "${name}";`,
        `  readonly paths: readonly IValkyriePath[];`,
        `} = {`,
        `  name: "${name}",`,
        `  paths: ${JSON.stringify(paths)},`,
        `};`,
      ]),
    ),
  );

  await writeModule(join(srcDir, "types.ts"), [
    "/** One path of an icon, drawn on a 16 by 16 canvas */",
    "export interface IValkyriePath {",
    "  readonly d: string;",
    '  readonly fillRule?: "evenodd";',
    "}",
    "/** The name of every Valkyrie icon, which is also its file name */",
    "export type IValkyrieName =",
    ...icons.map(({ name }, index) => `  | "${name}"${index === icons.length - 1 ? ";" : ""}`),
    "/** An icon, as passed to the `icon` prop of the Valkyrie component */",
    "export interface IValkyrieIcon {",
    "  readonly name: IValkyrieName;",
    "  readonly paths: readonly IValkyriePath[];",
    "}",
    "/** The names of the icons in a list of icons, for example `IValkyrieNameSubset<typeof myIcons>` */",
    'export type IValkyrieNameSubset<T extends readonly IValkyrieIcon[]> = T[number]["name"];',
  ]);

  await writeModule(join(srcDir, "ValkyrieIcons.ts"), [
    'export type * from "./types.js";',
    ...icons.map(({ slug, constName }) => `export { ${constName} } from "./icons/${slug}.js";`),
  ]);

  await writeModule(join(srcDir, "set.ts"), [
    ...icons.map(({ slug, constName }) => `import { ${constName} } from "./icons/${slug}.js";`),
    "/** Every Valkyrie icon, for icon pickers and overviews. Importing it bundles all icons. */",
    "export const valkyrieSet = [",
    ...icons.map(({ constName }) => `  ${constName},`),
    "] as const;",
  ]);

  console.log(picocolors.green("Success, %s icon modules written to %s"), icons.length, "src/icons");
  console.timeEnd(picocolors.cyan("Icon generation finished"));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
