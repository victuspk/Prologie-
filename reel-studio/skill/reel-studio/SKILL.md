---
name: reel-studio
description: Run the daily "history on a map" YouTube channel pipeline - research, pick true emotional stories, fact-check, write, animate (explainroo + the Reel Studio kit: maps and faceless silhouettes), sound, QA, and package each video with title, description, tags and pinned comment for upload. Use when the user says "make today's shorts", "run reel studio", "daily videos", "make a short about <story>", or asks for the channel's next long video.
---

# Reel Studio: daily pipeline

Channel format: **true, emotional history stories told on a map, with faceless animated silhouettes.**
English narration. Daily output: **2 Shorts** (45–55 s, 1080x1920), plus **1 long video every 2 days** (8–12 min, 16:9).
Upload mode: **semi-automatic** — the pipeline delivers finished files + an UPLOAD.md; the creator uploads in YouTube Studio or the app (API uploads stay locked to private until the Google project passes YouTube's API audit).

Everything lives in `reel-studio/` of this repo. Work in `reel-studio/work/` (git-ignored; holds renders). Commit only sources.

## 0. Setup (once per machine or cloud session)
```bash
node reel-studio/install.mjs                       # all repos pinned in repos.json, skills linked
(cd reel-studio/tools && npm install)              # map generator deps
NODE_USE_ENV_PROXY=1 npx --yes explainroo doctor --fetch   # voice + timing models (~860 MB)
```
- In a cloud session behind a proxy, prefix every explainroo command that downloads with `NODE_USE_ENV_PROXY=1` (Node's fetch ignores HTTPS_PROXY otherwise). Hosts needed: huggingface.co and its CDNs (us.aws.cdn.hf.co, cdn-lfs*.huggingface.co, cas-bridge.xethub.hf.co), www.youtube.com for research.
- Python QA needs numpy + Pillow; ffmpeg; Chromium (present in cloud sessions).

## The agents (run in this order)

| # | Agent | Tool / repo | Output |
|---|---|---|---|
| 1 | **Trend researcher** (weekly) | `youtube-outlier-finder`, `youtube-niche-finder`, skills `outlier-pulse`, `breakout-detector`, `youtube-scout` (need `YT_API_KEY`); without a key: `tools/yt_search.py` | `reel-studio/research/<date>.md`: outlier channels/videos in the niche, formats and hooks that work |
| 2 | **Story picker** | `stories.json` (story bank) + research notes | 2 stories with status `todo`, scored on emotion, map-ability, verifiability, not made before |
| 3 | **Fact checker** | WebSearch (2+ independent sources per claim) | facts list + sources; drop any number sources disagree on |
| 4 | **Script writer** | explainroo `docs writing`, `docs short-video`; skill `hook-machine` for hooks | `script.md` with `[#markers]` |
| 5 | **Map maker** | `tools/make-map.mjs` (Natural Earth via world-atlas) | `assets/map.js` with outlines + named points (+ a bbox to drop overseas territories) |
| 6 | **Animator** | explainroo + `kit/kit.js`; principles from skills `rossark-motion` (living motion), `video-director` (direction), `lemo-opuscar` styles for variety | `scenes.js` |
| 7 | **Sound** | explainroo music + SFX; skill `earshot` / `real-sound` for special effects | mixed audio at -14 LUFS |
| 8 | **QA** | `explainroo check / sheet / still / verify` + `vendor/video-director/video-director/scripts/qa_video.py` | all checks pass; you have LOOKED at the sheet |
| 9 | **Packager** | template below | `out/UPLOAD.md` |
| 10 | **Delivery** | SendUserFile (MP4 + UPLOAD.md); later WhatsApp/Telegram | creator gets the files |
| 11 | **Analytics** (with YouTube login) | BitsLogic pipeline agents 12–14 (`vendor/bitslogic-pipeline/agents.mjs`: replies, analytics, remix, lesson) | `lessons.json` rules fed back into agents 2 and 4 |

## Rules per stage

**Story picker**
- True, verifiable, emotional (loyalty, sacrifice, family, kindness, survival, reunion). Non-graphic: no gore, no violent close-ups.
- Avoid: politically disputed borders (Kashmir, Taiwan, Crimea...), movie clips, real photos of people, mental-health advice, kid-coded cartoons (made-for-kids risk).
- Must have a place for a map moment (a country, a route, a border, a front line).
- Prefer seasonal stories near their date (Christmas Truce in December).
- Mark the story `made` in `stories.json` with the episode folder when delivered.

**Fact checker**
- Only claims that 2+ reputable sources agree on (Britannica, Wikipedia + its cited sources, national archives, major outlets). Say "some accounts say" for contested details. Never invent quotes or numbers. Record sources in UPLOAD.md.

**Script writer (Shorts)**
- 100–120 words → 45–55 s. Scene 1 `{lead=0}`, hook in the first second (stakes or the surprising fact). 6–14 words per sentence. One `[#marker]` per visual change, at most ~2 s apart.
- Arc: hook → place on the map → bond/normal life → the break → the long wait/struggle → the emotional payoff. End with a plain sentence of the meaning.
- Names the voice may misread: `{Hachikō|Hachiko}`. Put 1–2 `*keywords*` per sentence for caption colour.

**Animator**
- `npx --yes explainroo init reel-studio/work/videos/<slug> --format vertical-short --size shorts`, then copy `reel-studio/kit/kit.js` into the project and `import * as K from './kit.js'`.
- `video.json`: `"pace": 1.0, "brand": {"background": "#0e1424", "accent": "#f2a541"}, "watermark": false`.
- Kit: `K.backdrop`, `K.floor` (platform/mud/street), `K.figure` (dog, person, soldier, child; hats; `wave`), `K.map` + `K.mapLine` + `K.pin`, `K.weather` (rain/snow/dust), `K.candles`, `K.tree`, `K.wall`, `K.counter`. Use `s.short.hook/sticker/kicker/payoff/flash/jolt` from explainroo.
- Layout: words at the top of `s.safe`; subjects stand on the floor at `s.safe.bottom - 40`; the floor/map fills the frame below the captions. `s.camera([])` in scenes with fixed layouts.
- New silhouette? Test it alone first: `node reel-studio/tools/dog.mjs "<Path2D code>"` and look at the PNG before using it.

**QA (must pass before delivery)**
- `explainroo check` → 0 errors; fix real overlaps and text outside the safe area.
- `explainroo sheet` → open the JPG and judge it like a viewer: the subject is readable, nothing empty, no cut-off text, the dog looks like a dog.
- `explainroo render` then `explainroo verify` → "passed" (-14 LUFS, narration understood).
- `python3 -I reel-studio/vendor/video-director/video-director/scripts/qa_video.py out/video.mp4 --out out/qa` → no FAIL; frozen stretches under 2 s.

**Packager — `out/UPLOAD.md`**
Three title options (hook-style, under 70 chars), a 3–5 line description that tells the story, sources, hashtags (`#shorts #history` + 4–5 topic tags), 10–12 tags, a pinned comment that asks a question, and settings: Made for kids: No · Category: Education · Altered/synthetic: No · Language: English.

## Long videos (every 2 days)
Same pipeline at `--size 16:9`, 8–12 minutes: one bigger story or 5–6 related stories ("5 dogs who waited"), chapters via `chapter="..."` in script scene braces (each ≥ 10 s, at least 3). Reuse the Shorts' map assets.

## Daily run checklist
1. `git pull`; run setup if this is a fresh machine.
2. Pick 2 stories (agent 2), fact-check (3).
3. For each: script → voice → map → scenes → check → sheet (look!) → fix → render → verify → qa_video → UPLOAD.md.
4. Copy sources (not renders) to `reel-studio/episodes/<nnn>-<slug>/`, update `stories.json`, commit and push.
5. Send both MP4s + UPLOAD.md files to the creator.
