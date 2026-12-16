import { writeFile } from 'node:fs/promises';
const img = (name, mode) => `<img src="profile/cards/${name}-${mode}.svg" alt="${name} ${mode}">`;
const names=['header','about','stack','stats','languages','streak','project-1','project-2','project-3','project-4','link-1','link-2','link-3','footer'];
let html='<!doctype html><meta charset="utf-8"><title>Profile cards preview</title><style>body{margin:0;font:14px system-ui;background:#e9dfd8;color:#201010}main{max-width:1280px;margin:32px auto;padding:0 20px}section{margin:24px 0}h1{font:700 24px ui-monospace}h2{font:700 16px ui-monospace}.row{display:grid;grid-template-columns:1fr 1fr;gap:18px}.dark{background:#140a0b;padding:20px;border-radius:16px}.light{background:#fbf3ec;padding:20px;border-radius:16px}img{display:block;width:100%;height:auto} @media(max-width:800px){.row{grid-template-columns:1fr}}</style><main><h1>Generated GitHub profile cards</h1>';
for(const n of names) html+=`<section><h2>${n}</h2><div class="row"><div class="light">${img(n,'light')}</div><div class="dark">${img(n,'dark')}</div></div></section>`;
html+='</main>';
await writeFile(new URL('../preview.html',import.meta.url),html);
console.log('Wrote preview.html');
