import { readFileSync } from "node:fs";
const pkg=JSON.parse(readFileSync("package.json","utf8"));
console.log(JSON.stringify({id:pkg.publisher+"."+pkg.name,engines:pkg.engines,activationEvents:pkg.activationEvents,contributes:pkg.contributes},null,2));
