import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts", "src/set.ts", "src/icons/*.ts"],
  unbundle: true,
  format: ["esm"],
  outDir: "dist",
  platform: "neutral",
  target: "es2021",
  fixedExtension: false,
  dts: true,
  sourcemap: true,
  copy: ["src/valkyrie.css"],
});
