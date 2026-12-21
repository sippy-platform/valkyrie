#!/usr/bin/env node

// Generates src/ValkyrieIcons.ts from the (SVGO-optimized) SVG files in icons/.
// The output is written already formatted, so regenerating only changes the lines of icons that changed.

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

      const data = (await readFile(join(iconsDir, file), "utf8")).trim();

      if (/[`\\]|\$\{/.test(data)) {
        throw new Error(`Icon "${file}" contains characters that can't be placed in a template literal.`);
      }

      return { constName: toConstName(slug), name: toIconName(slug), data };
    }),
  );

  const lines = ["// Generated file, run `pnpm icons`"];

  for (const { constName, name, data } of icons) {
    lines.push(
      `export const ${constName}: {`,
      `  name: "${name}";`,
      `  data: string;`,
      `} = {`,
      `  name: "${name}",`,
      `  data: \`${data}\`,`,
      `};`,
    );
  }

  lines.push(
    "export type Valkyrie =",
    ...icons.map(({ name }, index) => `  | "${name}"${index === icons.length - 1 ? ";" : ""}`),
    "export interface IValkyrie {",
    "  name: Valkyrie;",
    "  data: string;",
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
