import { readFileSync } from "node:fs";
import { expect,test } from "vitest";
const pkg=JSON.parse(readFileSync("package.json","utf8"));
test("command identifiers are unique",()=>{const ids=pkg.contributes.commands.map((c:{command:string})=>c.command);expect(new Set(ids).size).toBe(ids.length);});
test("extension entry and engine are declared",()=>{expect(pkg.main).toBe("./dist/extension.js");expect(pkg.engines.vscode).toMatch(/^\^1\./);});
