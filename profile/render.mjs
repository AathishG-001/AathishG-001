import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { siGithub, siLinkedin } from "simple-icons";
import config from "./config.json" with { type: "json" };

const data = JSON.parse(await readFile(new URL("./data/github.json", import.meta.url), "utf8"));
const fontBase64 = (await readFile(new URL("./assets/JetBrainsMono-subset.woff2", import.meta.url))).toString("base64");
const avatarMeta = config.avatar ? await sharp(new URL(`../${config.avatar}`, import.meta.url)).metadata() : null;
const cards = new URL("./cards/", import.meta.url);
await mkdir(cards, {recursive:true});

const themes = {
  light: {bg:"#FBF3EC", border:"#EAD3CC", text:"#1E0B0C", secondary:"#7A5E5A", empty:"#F1E2DD", shades:["#F7C6BF","#F08A80","#E1141A","#9A0B10"]},
  dark: {bg:"#140A0B", border:"#2E1A1C", text:"#FBF3EC", secondary:"#A98F8B", empty:"#24100F", shades:["#5A0D12","#9A1218","#E1141A","#FF5A5E"]}
};
const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const t=(x,y,s,size=18,weight=400,c="text")=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" class="${c}">${esc(s)}</text>`;
const rect=(x,y,w,h,fill,rx=8,extra="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`;
const seed=(s)=>[...s].reduce((a,c)=>a+c.charCodeAt(0),0);
function svg(w,h,title,body,c){return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title><style>
@font-face{font-family:'JetBrains Mono';src:url(data:font/woff2;base64,${fontBase64}) format('woff2');font-weight:400;font-style:normal;font-display:block}text{font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Consolas,monospace;letter-spacing:.1px}.text{fill:${c.text}}.secondary{fill:${c.secondary}}.accent{fill:${c.shades[2]}}.card{fill:${c.bg};stroke:${c.border};stroke-width:2}.sq{opacity:1;animation:build 12s linear infinite}.static{opacity:1}@keyframes build{0%,72%{opacity:1;transform:translateY(0)}82%,88%{opacity:0;transform:translateY(-2px)}96%,100%{opacity:1;transform:translateY(0)}}@media(prefers-reduced-motion:reduce){.sq{animation:none!important;opacity:1!important;transform:none!important}}</style>${body}</svg>`;}
function dots(c){return `${rect(24,20,10,10,c.shades[2],5)}${rect(42,20,10,10,c.shades[1],5)}${rect(60,20,10,10,c.shades[0],5)}`;}
function frame(w,h,label,c,inner){return `${rect(1,1,w-2,h-2,c.bg,18,`stroke="${c.border}"`)}${dots(c)}${t(88,30,label.toUpperCase(),11,700,"secondary")}${inner}`;}
function avatarGrid(x,y,c){
 const pattern=["000001111100000","000111111111000","001111111111100","011111111111110","111001111100111","111111111111111","111110000011111","011111111111110","001111111111100","000111111111000"];
 let out="";
 pattern.forEach((row,r)=>[...row].forEach((v,col)=>{const fill=v==="1"?c.shades[(r+col)%c.shades.length]:c.empty;out+=rect(x+col*10,y+r*10,8,8,fill,3,v==="1"?`class="sq" style="animation-delay:${(r*15+col)*.025}s"`:`class="static"`);}));
 return out;
}
function squares(x,y,cols,rows,size,gap,c,textSeed="grid"){
 let out="", total=cols*rows, s=seed(textSeed);
 for(let i=0;i<total;i++){const col=i%cols,row=Math.floor(i/cols);const on=((i*19+s)%13)<5;const fill=on?c.shades[(i+s)%c.shades.length]:c.empty;out+=rect(x+col*(size+gap),y+row*(size+gap),size,size,fill,Math.min(3,size/3),on?`class="sq" style="animation-delay:${(i%38)*.06}s"`:"class=\"static\"");}
 return out;
}
function pixelName(x,y,name,c){
 const map={A:["01110","10001","10001","11111","10001","10001","10001"],T:["11111","00100","00100","00100","00100","00100","00100"],H:["10001","10001","10001","11111","10001","10001","10001"],I:["11111","00100","00100","00100","00100","00100","11111"],S:["01111","10000","10000","01110","00001","00001","11110"],G:["01110","10001","10000","10111","10001","10001","01110"]};
 let out="";
 [...name].forEach((ch,k)=>{
  const glyph=map[ch]||map.A;
  glyph.forEach((row,r)=>{
   [...row].forEach((v,col)=>{
    if(v==="1") out+=rect(x+k*34+col*6,y+r*6,5,5,c.shades[2],2,`class="sq" style="animation-delay:${(k*7+r+col)*.04}s"`);
   });
  });
 });
 return out;
}
function iconPath(label){if(label==="GitHub") return siGithub.path;if(label==="LinkedIn") return siLinkedin.path;return null;}
function sample(c){return data.sample?`${rect(1090,34,150,27,c.empty,5)}${t(1103,53,"SAMPLE DATA",10,700,"secondary")}`:"";}
function header(c){let inner=`${frame(1280,420,"profile / header",c,"")}`;inner+=sample(c);inner+=avatarGrid(54,102,c);inner+=pixelName(570,112,config.shortName,c);inner+=t(570,205,config.name,32,800,"text");inner+=t(570,244,config.role,17,500,"secondary");inner+=t(570,276,config.location,15,500,"secondary");inner+=t(54,342,config.avatar?`photo grid ${avatarMeta?.width||""}×${avatarMeta?.height||""}`:"placeholder monogram · replace with profile/avatar.jpg when ready",14,700,"accent");inner+=t(54,370,"profile README / generated daily / no JavaScript required",13,400,"secondary");return svg(1280,420,"Aathish G GitHub profile",inner,c);}
function about(c){let inner=frame(1280,270,"profile / about",c,"");inner+=t(54,72,"$ git log --graph --oneline --decorate",16,700,"accent");config.about.forEach((a,i)=>{const y=115+i*34;inner+=t(54,y,"│",18,700,"accent");inner+=t(78,y, i===0?"●":"○",16,700,"accent");inner+=t(108,y,`${i?"a"+String(i+1).padStart(3,"0"):"f"+String(seed(a.message)).slice(-3)}  ${i===0?"(HEAD -> main) ":""}${a.message}`,14,500,"text");inner+=t(1060,y,a.date,12,500,"secondary");});return svg(1280,270,"About Aathish G",inner,c);}
function stack(c){let inner=frame(1280,230,"profile / stack",c,"");inner+=t(54,72,"TOOLS I USE TO SHIP",16,700,"accent");config.stack.forEach((v,i)=>{const x=54+(i%8)*148,y=96+Math.floor(i/8)*54;inner+=rect(x,y,132,38,c.empty,7);inner+=rect(x+10,y+10,18,18,c.shades[(i+1)%c.shades.length],4);inner+=t(x+40,y+25,v,12,700,"text");});return svg(1280,230,"Technology stack",inner,c);}
function stats(c){let inner=frame(630,300,"profile / stats",c,"");inner+=t(40,72,data.sample?"GITHUB NUMBERS · SAMPLE":"GITHUB NUMBERS",14,700,"accent");const vals=[["commits",data.commits],["PRs",data.prs],["issues",data.issues],["stars",data.stars],["repos",data.repos]];vals.forEach(([lab,val],i)=>{const x=42+i*114;const h=Math.max(12,Math.min(92,Math.log2(Number(val)+1)*20));inner+=t(x,108,String(val),20,800,"text");for(let j=0;j<Math.ceil(h/12);j++)inner+=rect(x,230-j*12,78,8,c.shades[(j+i)%c.shades.length],2,`class="sq" style="animation-delay:${(i*4+j)*.08}s"`);inner+=t(x,252,lab,11,500,"secondary");});return svg(630,300,"GitHub statistics",inner,c);}
function languages(c){let inner=frame(630,300,"profile / languages",c,"");inner+=t(40,72,"100 SQUARES = 100% OF THE CODE",14,700,"accent");for(let i=0;i<100;i++){const x=42+(i%10)*25,y=92+Math.floor(i/10)*15;const l=data.languages[Math.min(data.languages.length-1,Math.floor(i/20))]||{percent:0};const filled=i<Math.round((l.percent||0));inner+=rect(x,y,18,9,filled?c.shades[Math.floor(i/25)%c.shades.length]:c.empty,2,filled?`class="sq" style="animation-delay:${i*.025}s"`:"class=\"static\"");}data.languages.slice(0,5).forEach((l,i)=>{inner+=rect(42+i*112,264,9,9,c.shades[i%c.shades.length],2)+t(58+i*112,273,`${l.name} ${l.percent}%`,10,500,"secondary")});return svg(630,300,"Languages",inner,c);}
function streak(c){let inner=frame(1280,350,"profile / streak",c,"");inner+=t(54,72,"CONTRIBUTION YEAR",16,700,"accent");inner+=t(54,96,data.sample?"SAMPLE DATA":"PUBLIC CONTRIBUTIONS",12,500,"secondary");inner+=squares(54,122,52,7,14,4,c,"streak");inner+=t(54,270,`${data.contributions} total contributions`,18,800,"text");inner+=t(410,270,`${data.currentStreak} current streak`,18,800,"text");inner+=t(730,270,`${data.longestStreak} longest streak`,18,800,"text");inner+=t(54,300,"the longest run lights up one day at a time",12,500,"secondary");return svg(1280,350,"Contribution streak",inner,c);}
function project(c,p,i){let inner=frame(630,230,`project / 0${i+1}`,c,"");inner+=t(42,78,p.name,23,800,"text");inner+=t(42,108,p.description,12,500,"secondary");inner+=rect(42,132,10,10,c.shades[(i+1)%c.shades.length],5);inner+=t(62,142,p.language,11,700,"text");p.tags.forEach((tag,j)=>{const x=42+j*102;inner+=rect(x,170,88,25,c.empty,12)+t(x+12,187,tag,10,700,"secondary")});inner+=t(42,216,"open repository ↗",11,700,"accent");return svg(630,230,p.name,inner,c);}
function link(c,l,i){let inner=frame(300,110,"link",c,"");const path=iconPath(l.label);inner+=rect(36,50,32,32,c.shades[(i+1)%c.shades.length],8);inner+=path?`<svg x="43" y="57" width="18" height="18" viewBox="0 0 24 24" fill="${c.text}"><path d="${path}"/></svg>`:t(45,73,l.icon,13,800,"text");inner+=t(84,68,l.label,15,800,"text");inner+=t(84,86,l.label==="Email"?"contact":"connect",10,500,"secondary");return svg(300,110,l.label,inner,c);}
function footer(c){let inner=frame(1280,190,"profile / footer",c,"");inner+=t(54,72,"$ git push origin main",16,700,"accent");inner+=t(54,102,"Everything up-to-date",15,500,"text");for(let i=0;i<42;i++)inner+=rect(54+i*27,130,19,9,i<34?c.shades[2]:c.empty,3,i<34?`class="sq" style="animation-delay:${i*.035}s"`:"class=\"static\"");return svg(1280,190,"Everything up-to-date",inner,c);}

const renderers={header,about,stack,stats,languages,streak,footer};
for(const [name,fn] of Object.entries(renderers))for(const [mode,c] of Object.entries(themes))await writeFile(new URL(`./${name}-${mode}.svg`,cards),fn(c));
for(let i=0;i<config.projects.length;i++)for(const [mode,c] of Object.entries(themes))await writeFile(new URL(`./project-${i+1}-${mode}.svg`,cards),project(c,config.projects[i],i));
for(let i=0;i<config.links.length;i++)for(const [mode,c] of Object.entries(themes))await writeFile(new URL(`./link-${i+1}-${mode}.svg`,cards),link(c,config.links[i],i));
const picture=(name,alt,href="")=>`${href?`<a href="${esc(href)}">`:""}<picture><source media="(prefers-color-scheme: dark)" srcset="./profile/cards/${name}-dark.svg"><source media="(prefers-color-scheme: light)" srcset="./profile/cards/${name}-light.svg"><img src="./profile/cards/${name}-light.svg" width="100%" alt="${esc(alt)}"></picture>${href?"</a>":""}`;
let readme=`<!-- Generated by profile/render.mjs. Edit only profile/config.json. -->\n${picture("header","Animated Aathish G profile header")}\n\n${picture("about","Animated git log about card")}\n\n${picture("stack","Animated technology stack card")}\n\n<table><tr><td width="49%">${picture("stats","GitHub statistics card")}</td><td width="49%">${picture("languages","Languages card")}</td></tr></table>\n\n${picture("streak","Animated yearly contribution streak")}\n\n<h3>Selected projects</h3>\n<table><tr>`;
for(let i=0;i<4;i++)readme+=`<td width="49%">${picture(`project-${i+1}`,`Project ${config.projects[i].name}`,config.projects[i].url)}</td>${i===1?"</tr><tr>":""}`;
readme+=`</tr></table>\n\n<table><tr>`;for(let i=0;i<config.links.length;i++)readme+=`<td width="${Math.floor(100/config.links.length)}%">${picture(`link-${i+1}`,`${config.links[i].label} link`,config.links[i].url)}</td>`;readme+=`</tr></table>\n\n${picture("footer","Animated terminal footer")}\n`;
await writeFile(new URL("../README.md",import.meta.url),readme);
console.log("Rendered light/dark cards and README");
