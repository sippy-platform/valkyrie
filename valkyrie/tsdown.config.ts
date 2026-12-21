import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  outDir: "dist",
  platform: "neutral",
  target: "es2021",
  fixedExtension: false,
  dts: true,
  sourcemap: true,
  copy: ["src/valkyrie.css"],
});
