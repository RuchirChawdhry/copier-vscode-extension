import { context } from "esbuild";
const watch = process.argv.includes("--watch");
const build = await context({entryPoints:["src/extension.ts"],bundle:true,platform:"node",format:"cjs",target:"node20",external:["vscode"],outfile:"dist/extension.js",sourcemap:watch,minify:!watch});
if (watch) await build.watch();
else { try { await build.rebuild(); } finally { await build.dispose(); } }
