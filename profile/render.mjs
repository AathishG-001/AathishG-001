import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { siGithub, siLinkedin } from "simple-icons";
import config from "./config.json" with { type: "json" };

const data = JSON.parse(await readFile(new URL("./data/github.json", import.meta.url), "utf8"));
const fontBase64 = (await readFile(new URL("./assets/JetBrainsMono-subset.woff2", import.meta.url))).toString("base64");
const avatarMeta = config.avatar ? await sharp(new URL(`../${config.avatar}`, import.meta.url)).metadata() : null;
const cards = new URL("./cards/", import.meta.url);
await mkdir(cards, { recursive: true });

const themes = {
  light: { bg: "#F7EFE5", panel: "#FFF9F0", border: "#E6D2C2", text: "#25181B", secondary: "#765D59", muted: "#F0DFD0", accent: "#C94B3C", accent2: "#E5A13B", deep: "#5D263A", grid: "#E4C9B7" },
  dark: { bg: "#171012", panel: "#211619", border: "#473035", text: "#FFF4E8", secondary: "#C2A39A", muted: "#332125", accent: "#E86A54", accent2: "#E5A13B", deep: "#8D4055", grid: "#55343A" }
};

const esc = s => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const rect = (x, y, w, h, fill, rx = 10, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`;
const line = (x1, y1, x2, y2, stroke, width = 1, extra = "") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
const circle = (cx, cy, r, fill, extra = "") => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
const t = (x, y, s, size = 16, weight = 400, cls = "text", anchor = "start") => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" class="${cls}" text-anchor="${anchor}">${esc(s)}</text>`;
const seed = s => [...s].reduce((a, c) => a + c.charCodeAt(0), 0);

function svg(w, h, title, body, c) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title><style>
@font-face{font-family:'JetBrains Mono';src:url(data:font/woff2;base64,${fontBase64}) format('woff2');font-weight:400;font-style:normal;font-display:block}
text{font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;letter-spacing:.05px}.mono{font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Consolas,monospace;letter-spacing:.2px}.text{fill:${c.text}}.secondary{fill:${c.secondary}}.accent{fill:${c.accent}}.card{fill:${c.panel};stroke:${c.border};stroke-width:2}.sq{opacity:1;animation:drift 8s ease-in-out infinite;transform-origin:center}.static{opacity:1}.pulse{animation:pulse 3.8s ease-in-out infinite}.orbit{transform-origin:1075px 178px;animation:orbit 12s linear infinite}.scan{stroke-dasharray:18 12;animation:scan 5s ease-in-out infinite}@keyframes drift{0%,58%{opacity:1;transform:translateY(0) scale(1)}68%,78%{opacity:.28;transform:translateY(-3px) scale(.88)}90%,100%{opacity:1;transform:translateY(0) scale(1)}}@keyframes pulse{0%,100%{opacity:.55;transform:scaleX(1)}50%{opacity:1;transform:scaleX(1.35)}}@keyframes orbit{to{transform:rotate(360deg)}}@keyframes scan{0%,100%{stroke-dashoffset:0;opacity:.55}50%{stroke-dashoffset:-60;opacity:1}}@media(prefers-reduced-motion:reduce){.sq,.pulse,.orbit,.scan{animation:none!important;opacity:1!important;transform:none!important}}
</style>${body}</svg>`;
}

function shell(w, h, label, c, inner) {
  return `${rect(1, 1, w - 2, h - 2, c.panel, 20, `stroke="${c.border}"`)}${rect(36, 24, 76, 4, c.accent, 2)}${inner}`;
}
function squareGrid(x, y, cols, rows, size, gap, c, textSeed = "grid", ratio = .42) {
  let out = "", s = seed(textSeed);
  for (let i = 0; i < cols * rows; i++) {
    const col = i % cols, row = Math.floor(i / cols), on = ((i * 19 + s) % 17) / 17 < ratio;
    const fill = on ? [c.accent2, c.accent, c.deep][(i + s) % 3] : c.muted;
    out += rect(x + col * (size + gap), y + row * (size + gap), size, size, fill, Math.min(4, size / 3), on ? `class="sq" style="animation-delay:${(i % 30) * .06}s"` : `class="static"`);
  }
  return out;
}
function pixelName(x, y, name, c) {
  const map = { A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"], T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"], H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"], I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"], S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"], G: ["01110", "10001", "10000", "10111", "10001", "10001", "01110"] };
  let out = "";
  [...name].forEach((ch, k) => (map[ch] || map.A).forEach((row, r) => [...row].forEach((v, col) => { if (v === "1") out += rect(x + k * 34 + col * 6, y + r * 6, 5, 5, c.accent, 2, `class="sq" style="animation-delay:${(k * 7 + r + col) * .04}s"`); })));
  return out;
}
function iconPath(label) { return label === "GitHub" ? siGithub.path : label === "LinkedIn" ? siLinkedin.path : null; }
function sample(c) { return ""; }
function avatar(c) { return `${rect(950, 84, 250, 210, c.muted, 18)}${circle(1075, 178, 67, c.panel, `stroke="${c.border}" stroke-width="2"`)}${circle(1075, 178, 53, "none", `stroke="${c.accent2}" stroke-width="2" stroke-dasharray="4 8" class="orbit"`)}${t(1075, 190, "AG", 38, 800, "accent", "middle")}${t(1075, 238, "PHOTO PLACEHOLDER", 9, 800, "secondary", "middle")}`; }

function header(c) {
  let inner = sample(c) + t(54, 91, "HELLO, I'M", 12, 800, "accent") + pixelName(54, 125, config.shortName, c) + t(54, 206, config.role, 19, 650) + t(54, 242, config.location, 15, 500, "secondary") + line(54, 279, 650, 279, c.border) + t(54, 316, "Building useful web experiences for people and places around me.", 14, 500, "secondary") + t(54, 350, "MBA · NIT Tiruchirappalli", 11, 800, "accent", "start") + avatar(c);
  return svg(1280, 390, "Aathish G GitHub profile", shell(1280, 390, "Aathish G / profile", c, inner), c);
}
function about(c) {
  let inner = t(54, 70, "A little context", 25, 750) + t(54, 101, "A student builder focused on practical digital products.", 14, 500, "secondary");
  config.about.slice(0, 4).forEach((a, i) => { const x = 54 + i * 292; const words = String(a.message).split(" "); const chunks = []; for (let j = 0; j < words.length; j += 4) chunks.push(words.slice(j, j + 4).join(" ")); inner += line(x, 142, x + 210, 142, i === 0 ? c.accent : c.border, i === 0 ? 3 : 1, i === 0 ? `class="scan"` : "") + t(x, 169, a.date.toUpperCase(), 10, 800, "accent"); chunks.slice(0, 3).forEach((chunk, n) => { inner += t(x, 196 + n * 17, chunk, 11, 600); }); if (i < 3) inner += line(x + 240, 158, x + 240, 221, c.border); });
  return svg(1280, 245, "About Aathish G", shell(1280, 245, "profile / about", c, inner), c);
}
function stack(c) {
  let inner = t(54, 87, "The stack", 24, 750) + t(54, 116, "Tools I reach for when I want to ship.", 13, 500, "secondary");
  config.stack.forEach((v, i) => { const x = 54 + (i % 8) * 148, y = 148 + Math.floor(i / 8) * 45; inner += rect(x, y, 128, 30, i % 3 === 0 ? c.muted : c.bg, 15, `class="sq" style="animation-delay:${i * .16}s"`) + rect(x + 10, y + 9, 12, 12, [c.accent, c.accent2, c.deep][i % 3], 4) + t(x + 31, y + 20, v, 11, 700); });
  return svg(1280, 245, "Technology stack", shell(1280, 245, "profile / stack", c, inner), c);
}
function stats(c) {
  let inner = t(40, 88, data.sample ? "GitHub numbers · sample" : "GitHub numbers", 13, 800, "accent");
  const vals = [["commits", data.commits], ["PRs", data.prs], ["issues", data.issues], ["stars", data.stars], ["repos", data.repos]];
  vals.forEach(([lab, val], i) => { const x = 40 + i * 114, h = Math.max(15, Math.min(88, Math.log2(Number(val) + 1) * 20)); inner += t(x, 132, String(val), 22, 800) + t(x, 153, lab, 10, 700, "secondary") + rect(x, 220 - h, 72, h, i % 2 ? c.accent2 : c.accent, 8, `class="sq" style="animation-delay:${i * .12}s"`) + line(x, 226, x + 72, 226, c.border); });
  return svg(630, 290, "GitHub statistics", shell(630, 290, "profile / numbers", c, inner), c);
}
function languages(c) {
  let inner = t(40, 88, "Languages in the work", 13, 800, "accent");
  for (let i = 0; i < 100; i++) { const x = 40 + (i % 10) * 25, y = 112 + Math.floor(i / 10) * 14, l = data.languages[Math.min(data.languages.length - 1, Math.floor(i / 20))] || { percent: 0 }, filled = i < Math.round(l.percent || 0); inner += rect(x, y, 17, 8, filled ? [c.accent, c.accent2, c.deep][Math.floor(i / 25) % 3] : c.muted, 3, filled ? `class="sq" style="animation-delay:${i * .02}s"` : `class="static"`); }
  data.languages.slice(0, 5).forEach((l, i) => { inner += rect(40 + i * 112, 268, 8, 8, [c.accent, c.accent2, c.deep][i % 3], 3) + t(55 + i * 112, 276, `${l.name} ${l.percent}%`, 9, 650, "secondary"); });
  return svg(630, 290, "Languages", shell(630, 290, "profile / languages", c, inner), c);
}
function streak(c) {
  let inner = t(54, 88, "A year in contributions", 25, 750) + t(54, 119, data.sample ? "Sample activity while running locally" : "Public activity from GitHub", 13, 500, "secondary") + squareGrid(54, 148, 52, 6, 14, 4, c, "streak", .38) + t(54, 286, `${data.contributions} contributions`, 16, 750) + t(350, 286, `${data.currentStreak} current streak`, 16, 750) + t(650, 286, `${data.longestStreak} longest streak`, 16, 750, "secondary");
  return svg(1280, 330, "Contribution streak", shell(1280, 330, "profile / activity", c, inner), c);
}
function project(c, p, i) {
  let inner = t(42, 89, `0${i + 1}`, 12, 800, "accent") + t(42, 123, p.name, 24, 750) + t(42, 154, p.description, 12, 500, "secondary") + line(42, 177, 588, 177, c.border) + rect(42, 197, 9, 9, [c.accent, c.accent2, c.deep][i % 3], 3) + t(62, 206, p.language, 11, 750) + t(500, 206, "VIEW REPO ↗", 10, 800, "accent", "end");
  return svg(630, 235, p.name, shell(630, 235, "selected project", c, inner), c);
}
function socials(c) {
  let inner = t(54, 70, "Keep in touch", 21, 750) + t(54, 96, "A few useful places to find me.", 12, 500, "secondary");
  config.links.forEach((l, i) => { const x = 390 + i * 270, path = iconPath(l.label); inner += line(x - 24, 58, x - 24, 112, c.border); inner += rect(x, 68, 28, 28, [c.accent, c.accent2, c.deep][i % 3], 8); inner += path ? `<svg x="${x + 6}" y="${74}" width="16" height="16" viewBox="0 0 24 24" fill="${c.panel}"><path d="${path}"/></svg>` : t(x + 14, 87, l.icon, 12, 800, "text", "middle"); inner += t(x + 42, 82, l.label, 12, 800) + t(x + 42, 99, l.label === "Email" ? "email me" : "view profile", 9, 500, "secondary"); });
  return svg(1280, 145, "Contact links", shell(1280, 145, "connect", c, inner), c);
}
function footer(c) {
  let inner = t(54, 86, "Thanks for stopping by.", 25, 750) + t(54, 119, "More experiments are on the way.", 13, 500, "secondary") + t(1220, 106, "AATHISH / 2026", 10, 800, "accent", "end") + line(54, 153, 1226, 153, c.border);
  return svg(1280, 195, "Aathish G profile footer", shell(1280, 195, "end of README", c, inner), c);
}

const renderers = { header, about, stack, stats, languages, streak, socials, footer };
for (const [name, fn] of Object.entries(renderers)) for (const [mode, c] of Object.entries(themes)) await writeFile(new URL(`./${name}-${mode}.svg`, cards), fn(c));
for (let i = 0; i < config.projects.length; i++) for (const [mode, c] of Object.entries(themes)) await writeFile(new URL(`./project-${i + 1}-${mode}.svg`, cards), project(c, config.projects[i], i));
for (const file of await readdir(cards)) if (file.startsWith("link-") && file.endsWith(".svg")) await unlink(new URL(`./${file}`, cards));

const picture = (name, alt, href = "") => `${href ? `<a href="${esc(href)}">` : ""}<picture><source media="(prefers-color-scheme: dark)" srcset="./profile/cards/${name}-dark.svg"><source media="(prefers-color-scheme: light)" srcset="./profile/cards/${name}-light.svg"><img src="./profile/cards/${name}-light.svg" width="100%" alt="${esc(alt)}"></picture>${href ? "</a>" : ""}`;
let readme = `<!-- Generated by profile/render.mjs. Edit only profile/config.json. -->\n${picture("header", "Animated Aathish G profile header")}\n\n${picture("about", "Animated about card")}\n\n${picture("stack", "Animated technology stack card")}\n\n${picture("stats", "GitHub statistics card")}\n\n${picture("languages", "Languages card")}\n\n${picture("streak", "Animated yearly contribution activity")}\n\n<h3>Selected projects</h3>\n`;
for (let i = 0; i < 4; i++) readme += `${picture(`project-${i + 1}`, `Project ${config.projects[i].name}`, config.projects[i].url)}\n\n`;
readme += `${picture("socials", "Contact links")}\n\n`;
readme += `${picture("footer", "Profile footer")}\n`;
await writeFile(new URL("../README.md", import.meta.url), readme);
console.log("Rendered editorial light/dark cards and README");
