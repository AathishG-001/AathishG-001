import { mkdir, writeFile } from "node:fs/promises";
import { profile } from "./profile.config.mjs";

const ROOT = new URL("../", import.meta.url);
const ASSETS = new URL("../assets/", import.meta.url);
const token = process.env.GITHUB_TOKEN || "";
const headers = { "User-Agent": "aathishg-animated-profile" };
if (token) headers.Authorization = `Bearer ${token}`;

const esc = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const n = (value) => Number(value || 0).toLocaleString("en-IN");
const palette = { bg: "#07111f", panel: "#0c1a2a", panel2: "#102338", text: "#edf6ff", muted: "#91a8bf", green: "#63e6be", teal: "#75d7ff", blue: "#8da7ff", yellow: "#f2d27a", red: "#ff8e9e", grid: "#1a3046" };

async function github(path) {
  const response = await fetch(`https://api.github.com${path}`, { headers });
  if (!response.ok) throw new Error(`GitHub API ${response.status} for ${path}`);
  return response.json();
}

async function collect() {
  try {
    const repos = await github(`/users/${profile.username}/repos?per_page=100&sort=updated`);
    const languages = {};
    for (const repo of repos.filter((r) => !r.fork).slice(0, 30)) {
      if (!repo.language) continue;
      languages[repo.language] = (languages[repo.language] || 0) + Math.max(1, repo.size || 1);
    }
    const totalBytes = Object.values(languages).reduce((a, b) => a + b, 0) || 1;
    const languageShare = Object.entries(languages).map(([name, bytes]) => ({ name, percent: Math.round(bytes / totalBytes * 100) })).sort((a, b) => b.percent - a.percent).slice(0, 6);
    return {
      repos: repos.filter((r) => !r.fork).length,
      stars: repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0),
      forks: repos.reduce((sum, r) => sum + (r.forks_count || 0), 0),
      openIssues: repos.reduce((sum, r) => sum + (r.open_issues_count || 0), 0),
      languageShare,
      updated: new Date().toISOString().slice(0, 10)
    };
  } catch (error) {
    console.warn(`GitHub data unavailable: ${error.message}`);
    return { repos: 11, stars: 0, forks: 0, openIssues: 0, languageShare: [{ name: "HTML", percent: 40 }, { name: "JavaScript", percent: 35 }, { name: "TypeScript", percent: 25 }], updated: "offline fallback" };
  }
}

const shell = (width, height, title, body, extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title><defs><linearGradient id="wash" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0c1a2a"/><stop offset="1" stop-color="#07111f"/></linearGradient><pattern id="micro" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#193048" stroke-opacity=".20"/></pattern></defs><style>text{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.1px}.muted{fill:${palette.muted}}.text{fill:${palette.text}}.green{fill:${palette.green}}.teal{fill:${palette.teal}}.blue{fill:${palette.blue}}.yellow{fill:${palette.yellow}}.panel{fill:url(#wash);stroke:#1b3850;stroke-width:1}.sq{shape-rendering:crispEdges}</style><rect width="100%" height="100%" rx="18" fill="${palette.bg}"/><rect x="1" y="1" width="${width-2}" height="${height-2}" rx="17" fill="url(#micro)" stroke="#173149"/><rect x="18" y="18" width="${width-36}" height="${height-36}" rx="14" fill="none" stroke="#173149"/>${body}<circle cx="38" cy="31" r="4" fill="${palette.red}"/><circle cx="52" cy="31" r="4" fill="${palette.yellow}"/><circle cx="66" cy="31" r="4" fill="${palette.green}"/>${extra}</svg>`;
const rect = (x, y, w, h, fill, r = 3, cls = "") => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const text = (x, y, value, size = 14, cls = "text", weight = 400) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" class="${cls}">${esc(value)}</text>`;

function squareGrid(x, y, cols, rows, size, gap, seed = 7, active = palette.green) {
  let out = "";
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
    const on = ((row * 17 + col * 31 + seed * 13) % 11) < 4;
    const delay = ((row * cols + col) % 42) * 0.035;
    out += `<rect class="sq" x="${x + col * (size + gap)}" y="${y + row * (size + gap)}" width="${size}" height="${size}" rx="2" fill="${on ? active : palette.grid}" opacity="${on ? 0.82 : 0.38}"><animate attributeName="opacity" values="${on ? "0.18;0.95;0.95;0.18" : "0.35;0.55;0.35"}" dur="4.8s" begin="${delay}s" repeatCount="indefinite"/></rect>`;
  }
  return out;
}

function header() {
  const face = squareGrid(32, 46, 10, 10, 9, 2, 4, palette.teal);
  const mini = squareGrid(370, 28, 28, 5, 8, 3, 12, palette.green);
  return shell(900, 180, `${profile.name} animated GitHub profile`, `${rect(18, 18, 864, 144, palette.panel, 14)}${face}${text(160, 70, "HELLO, WORLD", 13, "green", 700)}${text(160, 108, profile.name.toUpperCase(), 28, "text", 800)}${text(160, 135, "student • developer • builder", 14, "muted")}${mini}${text(690, 88, "@" + profile.username, 13, "teal", 700)}${text(690, 116, "profile README", 12, "muted")}`);
}

function about() {
  const lines = ["building useful web experiences", "working with campus communities", "learning by shipping projects", "open to thoughtful collaboration"];
  let body = `${rect(18, 18, 864, 194, palette.panel, 14)}${text(42, 48, "ABOUT.md", 14, "green", 700)}${text(42, 77, "$ git log --oneline --about", 13, "muted")}`;
  lines.forEach((line, i) => { const y = 108 + i * 24; body += `${rect(43, y - 10, 9, 9, i === 0 ? palette.green : palette.teal, 2)}${text(70, y, `a${String(i + 1).padStart(3, "0")}  ${line}`, 13, "text")}<animateTransform attributeName="transform" type="translate" from="-12 0" to="0 0" dur="0.55s" begin="${i * 0.38}s" fill="freeze"/>`; });
  return shell(900, 230, "About Aathish G", body);
}

function stack() {
  const colors = [palette.teal, palette.green, palette.yellow, palette.blue, palette.red, "#c58cff", palette.green];
  let body = `${rect(18, 18, 864, 162, palette.panel, 14)}${text(42, 48, "STACK", 14, "green", 700)}${text(42, 73, "tools I use to turn ideas into working pages", 13, "muted")}`;
  profile.stack.forEach((item, i) => { const x = 42 + i * 116; body += `${rect(x, 98, 92, 48, palette.panel2, 8)}${rect(x + 10, 108, 12, 28, colors[i], 3)}${text(x + 30, 128, item, 12, "text", 700)}<animateTransform attributeName="transform" type="translate" from="0 16" to="0 0" dur="0.5s" begin="${i * 0.18}s" fill="freeze"/>`; });
  return shell(900, 198, "Technology stack", body);
}

function stats(data) {
  const items = [["REPOSITORIES", data.repos, palette.green], ["STARS", data.stars, palette.yellow], ["FORKS", data.forks, palette.teal], ["ISSUES", data.openIssues, palette.blue]];
  let body = `${rect(18, 18, 864, 220, palette.panel, 14)}${text(42, 50, "GITHUB STATS", 13, "green", 700)}${text(42, 76, `synced ${data.updated}`, 12, "muted")}`;
  items.forEach(([label, value, color], i) => { const x = 54 + i * 205; const tower = Math.min(7, Math.max(1, Number(value) || 1)); body += `${text(x, 106, label, 11, "muted", 700)}${text(x, 137, n(value), 23, "text", 800)}`; for (let j = 0; j < tower; j++) body += rect(x, 155 + (6 - j) * 9, 126, 6, color, 2); });
  return shell(900, 256, "GitHub statistics", body);
}

function languages(data) {
  const cells = [];
  const colors = [palette.green, palette.teal, palette.blue, palette.yellow, palette.red, "#c58cff"];
  for (let i = 0; i < 100; i++) { const x = 42 + (i % 25) * 28; const y = 92 + Math.floor(i / 25) * 22; const rank = i % data.languageShare.length; cells.push(rect(x, y, 20, 14, colors[rank], 2, "sq")); }
  const legend = data.languageShare.map((l, i) => `${rect(42 + i * 130, 195, 10, 10, colors[i], 2)}${text(58 + i * 130, 205, `${l.name} ${l.percent}%`, 11, "muted")}`).join("");
  return shell(900, 228, "Languages used across repositories", `${rect(18, 18, 864, 192, palette.panel, 14)}${text(42, 50, "LANGUAGES", 14, "green", 700)}${text(42, 72, "100 squares • a visual snapshot of the codebase", 12, "muted")}${cells.join("")}${legend}`);
}

function streak() {
  let body = `${rect(18, 18, 864, 184, palette.panel, 14)}${text(42, 49, "CONTRIBUTION RHYTHM", 14, "green", 700)}${text(42, 74, "small steps become visible when they compound", 12, "muted")}`;
  body += squareGrid(42, 96, 52, 4, 12, 4, 16, palette.green);
  body += text(42, 176, "less", 11, "muted") + text(810, 176, "more", 11, "muted");
  return shell(900, 220, "Contribution rhythm", body);
}

function projects() {
  let body = `${rect(18, 18, 864, 290, palette.panel, 14)}${text(42, 50, "SELECTED PROJECTS", 14, "green", 700)}${text(42, 75, "repositories worth a closer look", 12, "muted")}`;
  profile.projects.forEach((p, i) => { const col = i % 2; const row = Math.floor(i / 2); const x = 42 + col * 414; const y = 96 + row * 64; body += `${rect(x, y, 392, 50, palette.panel2, 8)}${rect(x + 14, y + 16, 18, 18, [palette.teal, palette.green, palette.yellow, palette.blue, palette.red][i], 3)}${text(x + 46, y + 22, p.label, 13, "text", 700)}${text(x + 46, y + 40, `${p.language}  •  github.com/${profile.username}/${p.name}`, 10, "muted")}`; });
  body += `${rect(42, 274, 816, 20, palette.grid, 4)}${text(58, 289, "view all repositories →", 11, "teal", 700)}`;
  return shell(900, 326, "Featured repositories", body);
}

function footer() {
  let body = `${rect(18, 18, 864, 124, palette.panel, 14)}${text(42, 53, "$ git push origin main", 14, "green", 700)}${text(42, 80, "Everything up-to-date", 13, "text")}`;
  for (let i = 0; i < 34; i++) body += rect(42 + i * 23, 102, 16, 8, i < 27 ? palette.green : palette.grid, 2);
  return shell(900, 160, "Everything up-to-date", body);
}

function readme() {
  const img = (name, alt) => `<img src="./assets/${name}.svg" width="100%" alt="${alt}">`;
  return `<!-- Generated by scripts/generate-profile.mjs. Edit scripts/profile.config.mjs instead. -->\n${img("header", "Animated contribution-square profile header")}\n\n${img("about", "Animated about section styled like a git log")}\n\n${img("stack", "Animated technology stack cards")}\n\n${img("stats", "Animated GitHub statistics towers")}\n\n${img("languages", "Animated language contribution squares")}\n\n${img("streak", "Animated contribution rhythm grid")}\n\n${img("projects", "Animated featured project cards")}\n\n${img("footer", "Animated terminal footer")}\n\n<p align="center"><a href="${profile.linkedin}">LinkedIn</a> · <a href="mailto:${profile.email}">Email</a> · <a href="${profile.github}">GitHub</a> · <a href="${profile.website}">Live project</a></p>\n`;
}

const data = await collect();
await mkdir(ASSETS, { recursive: true });
const files = { header: header(), about: about(), stack: stack(), stats: stats(data), languages: languages(data), streak: streak(), projects: projects(), footer: footer() };
for (const [name, contents] of Object.entries(files)) await writeFile(new URL(`./${name}.svg`, ASSETS), contents, "utf8");
await writeFile(new URL("./README.md", ROOT), readme(), "utf8");
console.log(`Generated ${Object.keys(files).length} SVG cards and README.md`);
