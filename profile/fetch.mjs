import { mkdir, writeFile } from "node:fs/promises";
import config from "./config.json" with { type: "json" };

const output = new URL("./data/github.json", import.meta.url);
const sample = {
  sample: true,
  contributions: 0,
  commits: 0,
  prs: 0,
  issues: 0,
  stars: 0,
  repos: 11,
  followers: 0,
  currentStreak: 0,
  longestStreak: 0,
  languages: [{name:"HTML", percent:40}, {name:"JavaScript", percent:35}, {name:"TypeScript", percent:25}],
  days: Array.from({length: 364}, (_, i) => ({count: i % 11 === 0 ? 1 : 0}))
};

if (!process.env.GITHUB_TOKEN) {
  await mkdir(new URL("./data/", import.meta.url), {recursive:true});
  await writeFile(output, JSON.stringify(sample, null, 2));
  console.log("No GITHUB_TOKEN; wrote sample data and exited successfully.");
  process.exit(0);
}

const query = `query($login:String!){ user(login:$login){ followers{totalCount} repositories(first:100,ownerAffiliations:OWNER){totalCount nodes{stargazerCount primaryLanguage{name} languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}} contributionsCollection{totalCommitContributions totalPullRequestContributions totalIssueContributions contributionCalendar{totalContributions weeks{contributionDays{contributionCount}}} restrictedContributionsCount} } }`;
const response = await fetch("https://api.github.com/graphql", {method:"POST", headers:{"Authorization":`bearer ${process.env.GITHUB_TOKEN}`,"Content-Type":"application/json","User-Agent":"aathishg-profile-cards"}, body:JSON.stringify({query,variables:{login:config.username}})});
if (!response.ok) throw new Error(`GitHub GraphQL ${response.status}`);
const payload = await response.json();
if (payload.errors) throw new Error(payload.errors.map(e=>e.message).join("; "));
const user = payload.data.user;
const repos = user.repositories.nodes;
const langBytes = {};
for (const repo of repos) for (const edge of repo.languages.edges) langBytes[edge.node.name]=(langBytes[edge.node.name]||0)+edge.size;
const total = Object.values(langBytes).reduce((a,b)=>a+b,0)||1;
const days = user.contributionsCollection.contributionCalendar.weeks.flatMap(w=>w.contributionDays);
const counts = days.map(d=>d.contributionCount);
let current=0, longest=0, run=0;
for (const count of counts) { run=count>0?run+1:0; current=count>0?run:current; longest=Math.max(longest,run); }
const data = {sample:false, contributions:user.contributionsCollection.contributionCalendar.totalContributions, commits:user.contributionsCollection.totalCommitContributions, prs:user.contributionsCollection.totalPullRequestContributions, issues:user.contributionsCollection.totalIssueContributions, stars:repos.reduce((a,r)=>a+r.stargazerCount,0), repos:user.repositories.totalCount, followers:user.followers.totalCount, currentStreak:current, longestStreak:longest, languages:Object.entries(langBytes).map(([name,bytes])=>({name,percent:Math.round(bytes/total*100)})).sort((a,b)=>b.percent-a.percent).slice(0,6), days};
await mkdir(new URL("./data/", import.meta.url), {recursive:true});
await writeFile(output, JSON.stringify(data,null,2));
console.log("Fetched GitHub data for", config.username);
