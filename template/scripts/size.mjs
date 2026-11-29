import { readdirSync,statSync } from "node:fs";
import { join } from "node:path";
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(dir,e.name)):[join(dir,e.name)]);}
const files=walk("dist").filter(p=>!p.includes(join("dist","test"))).map(path=>({path,bytes:statSync(path).size}));
console.log(JSON.stringify({files,totalBytes:files.reduce((n,f)=>n+f.bytes,0)},null,2));
