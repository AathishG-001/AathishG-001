import { readFile, writeFile } from 'node:fs/promises';
import subsetFont from 'subset-font';
const input = await readFile(new URL('./assets/JetBrainsMono-Regular.ttf', import.meta.url));
const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@._->()/:·,!?%+ #';
const output = await subsetFont(input, chars, { targetFormat: 'woff2', preserveNameIds: [1, 2, 4, 6] });
await writeFile(new URL('./assets/JetBrainsMono-subset.woff2', import.meta.url), output);
console.log(`Created JetBrains Mono subset: ${output.length} bytes`);
