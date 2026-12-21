#!/usr/bin/env node

// Generates src/ValkyrieIcons.ts from the (SVGO-optimized) SVG files in icons/.
// `pnpm icons:ts` formats the output afterwards, so regenerating only changes the lines of icons that changed.

import { readdir, readFile, writeFile } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import picocolors from "picocolors";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const iconsDir = join(root, "icons");
const outFile = join(root, "src", "ValkyrieIcons.ts");

/** "arrow-up" -> "viArrowUp" */
const toConstName = (slug) =>
  `vi${slug
    .split("-")
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join("")}`;

/** "arrow-up" -> "arrow_up" */
const toIconName = (slug) => slug.replaceAll("-", "_");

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

      return { constName: toConstName(slug), name: toIconName(slug), paths: parsePaths(file, svg) };
    }),
  );

  const lines = ["// Generated file, run `pnpm icons`"];

  lines.push("export interface IValkyriePath {", "  d: string;", '  fillRule?: "evenodd";', "}");

  for (const { constName, name, paths } of icons) {
    lines.push(
      `export const ${constName}: {`,
      `  name: "${name}";`,
      `  paths: IValkyriePath[];`,
      `} = {`,
      `  name: "${name}",`,
      `  paths: ${JSON.stringify(paths)},`,
      `};`,
    );
  }

  lines.push(
    "export type Valkyrie =",
    ...icons.map(({ name }, index) => `  | "${name}"${index === icons.length - 1 ? ";" : ""}`),
    "export interface IValkyrie {",
    "  name: Valkyrie;",
    "  paths: IValkyriePath[];",
    "}",
    'export type IValkyrieNameSubset<T extends Readonly<IValkyrie[]>> = T[number]["name"];',
    "export const valkyrieSet = [",
    ...icons.map(({ constName }) => `  ${constName},`),
    "];",
  );

  await writeFile(outFile, `${lines.join("\n")}\n`);

  console.log(picocolors.green("Success, %s icons written to %s"), icons.length, "src/ValkyrieIcons.ts");
  console.timeEnd(picocolors.cyan("Icon generation finished"));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
