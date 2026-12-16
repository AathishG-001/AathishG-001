import { readdir, readFile } from 'node:fs/promises';
const dir = new URL('./cards/', import.meta.url);
const files = (await readdir(dir)).filter(f => f.endsWith('.svg'));
if (files.length !== 28) throw new Error(`Expected 28 SVG cards, found ${files.length}`);
for (const file of files) {
  const s = await readFile(new URL(file, dir), 'utf8');
  if (!s.startsWith('<svg') || !s.endsWith('</svg>')) throw new Error(`${file}: malformed SVG wrapper`);
  if (!s.includes('data:font/woff2;base64,')) throw new Error(`${file}: missing embedded font`);
  if (!s.includes('prefers-reduced-motion')) throw new Error(`${file}: missing reduced-motion fallback`);
  if (/href="https?:\/\//.test(s) || /url\(https?:\/\//.test(s)) throw new Error(`${file}: external resource URL found inside SVG`);
}
const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
if (!readme.includes('prefers-color-scheme: dark') || !readme.includes('<a href=')) throw new Error('README missing theme switching or clickable wrappers');
console.log(`Validated ${files.length} self-contained SVG cards and README.md`);
