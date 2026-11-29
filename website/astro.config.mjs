import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
export default defineConfig({site:"https://ruchirchawdhry.github.io",base:"/copier-vscode-extension",integrations:[starlight({title:"Copier VS Code Extension",sidebar:[{label:"Getting started",link:"/"},{label:"Capabilities",link:"/recipes/"}]})]});
