import { build } from "esbuild";
import { runTests } from "@vscode/test-electron";
import { mkdtempSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve,join } from "node:path";
import { spawnSync } from "node:child_process";
import { createServer } from "node:net";
if(!process.argv.includes("--skip-build")){
 const result=spawnSync("pnpm",["build"],{stdio:"inherit",shell:process.platform==="win32"});
 if(result.status!==0)process.exit(1);
}
await build({entryPoints:["tests/integration/extension.test.ts"],outfile:"dist/test/extension.test.js",bundle:true,platform:"node",format:"cjs",external:["vscode"]});
const profile=mkdtempSync(join(tmpdir(),"vscode-extension-test-"));
mkdirSync(join(profile,"extensions"));
const screenshotArgs=[];
if(process.env.SCREENSHOT_DIR){
 const listener=createServer();
 await new Promise(resolve=>listener.listen(0,"127.0.0.1",resolve));
 const port=listener.address().port;
 await new Promise(resolve=>listener.close(resolve));
 process.env.SCREENSHOT_CDP_PORT=String(port);
 screenshotArgs.push("--remote-debugging-port="+port,"--remote-debugging-address=127.0.0.1");
}
try{await runTests({version:process.env.VSCODE_VERSION||"1.148.0",extensionDevelopmentPath:resolve(process.env.EXTENSION_TEST_PATH||"."),extensionTestsPath:resolve("dist/test/extension.test.js"),launchArgs:[resolve(process.env.SHOWCASE_WORKSPACE||"examples"),"--user-data-dir="+join(profile,"user"),"--extensions-dir="+join(profile,"extensions"),"--disable-workspace-trust","--skip-welcome","--skip-release-notes",...screenshotArgs]});}finally{rmSync(profile,{recursive:true,force:true});}
