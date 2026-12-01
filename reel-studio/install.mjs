#!/usr/bin/env node
// Clones every repo in repos.json at its pinned commit into reel-studio/vendor/<name>
// and links each listed skill folder into <repo root>/.claude/skills/<skill-name>.
// Safe to run again: existing clones are moved to the pinned commit, links are refreshed.
//   node reel-studio/install.mjs            install everything
//   node reel-studio/install.mjs explainroo only the named repos
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, lstatSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const VENDOR = join(HERE, "vendor");
const SKILLS = join(ROOT, ".claude", "skills");
const { repos } = JSON.parse(readFileSync(join(HERE, "repos.json"), "utf8"));
const only = process.argv.slice(2);

const git = (args, cwd) => execFileSync("git", args, { cwd, stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, GIT_LFS_SKIP_SMUDGE: "1" } }).toString().trim();

mkdirSync(VENDOR, { recursive: true });
mkdirSync(SKILLS, { recursive: true });

for (const r of repos) {
  if (only.length && !only.includes(r.name)) continue;
  const dir = join(VENDOR, r.name);
  try {
    if (!existsSync(join(dir, ".git"))) {
      git(["init", "-q", dir]);
      git(["remote", "add", "origin", r.url], dir);
    }
    let head = "";
    try { head = git(["rev-parse", "HEAD"], dir); } catch {} // empty repo has no HEAD yet
    if (head !== r.commit) {
      git(["fetch", "-q", "--depth", "1", "--filter=blob:limit=5m", "origin", r.commit], dir);
      git(["checkout", "-q", "--force", "FETCH_HEAD"], dir);
    }
  } catch (e) {
    console.log(`x ${r.name}: ${String(e.stderr || e.message).split("\n")[0]}`);
    continue;
  }
  const linked = [];
  for (const s of r.skills) {
    const src = join(dir, s);
    if (!existsSync(join(src, "SKILL.md"))) { console.log(`  ! ${r.name}: no SKILL.md in ${s}`); continue; }
    const name = s === "." ? r.name : basename(s);
    const dest = join(SKILLS, name);
    try { if (lstatSync(dest)) rmSync(dest, { recursive: true, force: true }); } catch {}
    symlinkSync(relative(SKILLS, src), dest, "dir");
    linked.push(name);
  }
  console.log(`ok ${r.name.padEnd(24)} ${r.commit.slice(0, 7)}  ${r.license.split(" ")[0].padEnd(12)} skills: ${linked.join(", ") || "-"}`);
}
// Our own skills in reel-studio/skill/<name>/SKILL.md
const OWN = join(HERE, "skill");
if (!only.length && existsSync(OWN)) {
  for (const name of readdirSync(OWN)) {
    if (!existsSync(join(OWN, name, "SKILL.md"))) continue;
    const dest = join(SKILLS, name);
    try { if (lstatSync(dest)) rmSync(dest, { recursive: true, force: true }); } catch {}
    symlinkSync(relative(SKILLS, join(OWN, name)), dest, "dir");
    console.log(`ok own skill: ${name}`);
  }
}
console.log(`\nSkills linked in ${relative(ROOT, SKILLS)}/. Start a new Claude Code session in ${basename(ROOT)} to load them.`);
