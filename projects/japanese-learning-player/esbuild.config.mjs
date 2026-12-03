import esbuild from "esbuild";
import fs from "fs";
import path from "path";

const prod = process.argv[2] === "production";
const outDir = path.resolve("../../.obsidian/plugins/japanese-learning-player");
fs.mkdirSync(outDir, { recursive: true });

const context = await esbuild.context({
  entryPoints: ["src/main.ts"],
  bundle: true,
  external: [
    "obsidian",
    "electron",
    "@codemirror/autocomplete",
    "@codemirror/collab",
    "@codemirror/commands",
    "@codemirror/language",
    "@codemirror/lint",
    "@codemirror/search",
    "@codemirror/state",
    "@codemirror/view",
    "@lezer/common",
    "@lezer/highlight",
    "@lezer/lr",
  ],
  format: "cjs",
  target: "es2020",
  logLevel: "info",
  sourcemap: prod ? false : "inline",
  treeShaking: true,
  outfile: path.join(outDir, "main.js"),
});

// Copy manifest.json & styles.css into .obsidian/plugins/japanese-learning-player/
for (const fname of ["manifest.json", "styles.css"]) {
  if (fs.existsSync(fname)) {
    fs.copyFileSync(fname, path.join(outDir, fname));
  }
}

if (prod) {
  await context.rebuild();
  await context.dispose();
  console.log("Built production plugin to:", outDir);
} else {
  await context.watch();
}
