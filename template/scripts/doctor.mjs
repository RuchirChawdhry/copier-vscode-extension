import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
const checks=[["node",["--version"]],["pnpm",["--version"]],["code",["--version"]],["task",["--version"]]].map(([name,args])=>{const r=spawnSync(name,args,{encoding:"utf8",shell:process.platform==="win32"});return {name,ok:r.status===0,version:r.stdout?.trim().split("\n")[0],action:r.status===0?undefined:"Install "+name+" and add it to PATH"};});
checks.push({name:"lockfile",ok:existsSync("pnpm-lock.yaml"),action:"Run pnpm install and commit the lockfile"});
const ok=checks.every(c=>c.ok);
if(process.argv.includes("--json"))console.log(JSON.stringify({ok,checks},null,2));else for(const c of checks)console.log((c.ok?"OK":"FAIL")+" "+c.name+" "+(c.version??c.action??""));
process.exitCode=ok?0:1;
