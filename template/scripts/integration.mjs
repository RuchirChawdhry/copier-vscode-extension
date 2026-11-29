import { build } from "esbuild";
import { runTests } from "@vscode/test-electron";
import { mkdtempSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve,join } from "node:path";
import { spawnSync } from "node:child_process";
if(!process.argv.includes("--skip-build")){
 const result=spawnSync("pnpm",["build"],{stdio:"inherit",shell:process.platform==="win32"});
 if(result.status!==0)process.exit(1);
}
await build({entryPoints:["tests/integration/extension.test.ts"],outfile:"dist/test/extension.test.js",bundle:true,platform:"node",format:"cjs",external:["vscode"]});
const profile=mkdtempSync(join(tmpdir(),"vscode-extension-test-"));
mkdirSync(join(profile,"extensions"));
try{await runTests({version:process.env.VSCODE_VERSION||"stable",extensionDevelopmentPath:resolve(process.env.EXTENSION_TEST_PATH||"."),extensionTestsPath:resolve("dist/test/extension.test.js"),launchArgs:[resolve("examples"),"--user-data-dir="+join(profile,"user"),"--extensions-dir="+join(profile,"extensions"),"--disable-workspace-trust","--skip-welcome","--skip-release-notes"]});}finally{rmSync(profile,{recursive:true,force:true});}
