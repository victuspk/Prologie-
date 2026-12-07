---
name: reel-studio
description: Make one Paper History video end to end — a true, emotional history story told with paper-felt puppets on printed maps (Comic History poster style), 61–75 s, fast-paced, English narration — and deliver it to the creator's Mac with title, caption and pinned comment. Use for "make today's video", "run reel studio", scheduled Paper History runs, or "make a short about <story>".
---

# Paper History — one video, end to end

Channel: **Paper History** (@paperhistory). True emotional stories (loyalty, family, sacrifice, rescue, reunion), told with **paper-felt puppets on printed maps**. Every video **61–75 s**, **fast** (motion every second), English.
Reference episodes: `reel-studio/episodes/004-hachiko/` (the standard), `002-christmas-truce/poster-fast/`.
Read `reel-studio/SCRIPT_FORMULA.md` and `reel-studio/REPO_TESTS.md` once per session.

## 0. Setup (fresh container)
```bash
node reel-studio/install.mjs
(cd reel-studio/tools && npm install)
NODE_USE_ENV_PROXY=1 npx --yes explainroo doctor --fetch
pip install -q scipy librosa "earshot @ git+https://github.com/Leonxlnx/earshot"
(cd reel-studio/vendor/huashu-motion && npm i --silent && NODE_USE_ENV_PROXY=1 node cli/om.js music build)
GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/ajbrosmedia-crypto/reel-studio-assets /home/user/ajbrosmedia-crypto/reel-studio-assets   # or git pull
```
Fonts: copy `reel-studio/work/poster-truce/fast/assets/fonts` or reinstall @fontsource/{im-fell-english-sc,im-fell-english,lilita-one,old-standard-tt} and copy the woff2 files.

## 1. Story (research + fact check)
- Next `todo` story in `reel-studio/stories.json` (emotional, true, non-graphic, has a map moment, reuses cast where possible). Prefer seasonal ones near their date.
- WebSearch: every fact from 2+ sources. Find the **ending most people don't know** (the twist that answers the hook).
- Mark it `in-progress`, then `made` with the episode folder when delivered.

## 2. Script (`SCRIPT_FORMULA.md`)
200–220 words → 62–70 s at `speed 1.1, pace 1.15, lead 0.05, hold 0.1–0.15, sentenceGap 0.08`. Hook + open question in 3 s; origin on the map; ritual/bond; the break; time passing fast; proof; "Now, the part almost nobody knows…" twist; last line resolves the first. `[#markers]` on every visual change. `voice --estimate` until 62–70 s, then `voice`.

## 3. Art via the creator's ChatGPT (Mac attached, a Safari tab open on chatgpt.com; gen.sh finds it by URL)
- Reuse the cast first: `reel-studio-assets/cast/` (Akita dog, 1920s gentleman, props, station, campus) and `christmas-truce/` (British/German soldiers, props, night/dawn trenches).
- New images only for what the story needs (usually 2–4): character part sheets (16:9, chroma green #00B140, pieces separated, brass split pins, 3 expression heads), props sheet (16:9, green), backgrounds (9:16 layered felt diorama, empty lower third, no people/text). Copy the wording style of `reel-studio/episodes/002-christmas-truce/poster/PROMPTS.md` and say "same felt-and-card paper style as the images above" in the same ChatGPT chat.
- Generate: write `/Users/junaidahmed/Desktop/cloude/send_<name>.js` (the prompt in a JS file, like the existing ones) and run `/Users/junaidahmed/Desktop/cloude/gen.sh <send.js> <out.png>` on the Mac; check the PNG with Read. If ChatGPT answers with text (limit), wait and retry later or switch to the Gemini tab.
- Move to the build machine: on the Mac `cd ~/Desktop/cloude/reel-studio-assets && git add -A && git commit -m ... && git push`; here `git pull` in `/home/user/ajbrosmedia-crypto/reel-studio-assets`.

## 4. Build (`reel-studio/work/<slug>/film`)
- Copy `video.json` and `assets/fonts` from `work/hachiko2/film`, set the title; `"captions": false` (our own captions), `"sfx": "minimal"`, `"music": {"src": "assets/music.mp3", "volume": 0.45}`.
- Copy `reel-studio/kit/poster.js` next to `scenes.js`; import its helpers (see episode 004 for every helper in use: `dog`, `prof`, `panel`, `prop`, `cam`, `printedMap`, `pin`, `stamp`, `counter`, `caption`, `titleCard`, `rain`, `paperSnow`, `petals`, `overlay`, `sfx`, `subs`, `pageFrame`).
- Parts: `python3 -I reel-studio/tools/cut_parts.py <sheet> <out> <prefix>`; read the debug JPG; find pin positions (gold dots) as in episode 004; write `assets/parts.js`. New rigs follow `dog()`/`prof()` in the kit (pins → pivots).
- Map: `node reel-studio/tools/make-print-map.mjs assets/printmap.js "<bbox>" "<id:NAME:#color;...>" "<points>"` (ids are 3-digit strings, e.g. "056").
- Music: pick from `node reel-studio/vendor/huashu-motion/cli/om.js music --list` by mood; copy to `assets/music.mp3`; beat grid: `python3 reel-studio/tools/beats.py assets/music.mp3 assets/beats.js 80` → `assets/beats.js`.
- SFX: `earshot make "<sound>" -o x.ogg` → mp3 in `assets/sfx/`.
- Optional 3D opener: `reel-studio/tools/three-intro.html` + `three-rec.cjs` (station image + cut-out) → `assets/intro3d.mp4`, played with `s.clip` in the hook.
- Every scene: `cam()` keys on each sentence (snapped to beats, drifting between), `subs(s)` and `pageFrame(s)` last. ≤3 full-frame shocks per film.

## 5. QA (all must pass)
`explainroo check` (0 errors) → `explainroo sheet` (LOOK at it: faces clear of captions, nothing cut at the frame) → `render` → `verify` (passed, -14 LUFS) → `qa_video.py` (no FAIL) → `node reel-studio/vendor/huashu-motion/cli/om.js qa out/video.mp4` (**"no stretch of ≥1 s without motion"**) → `node reel-studio/vendor/take-one/scripts/audio-check.mjs out/video.mp4` (PASS).

## 6. Package and deliver
- `out/UPLOAD.md`: title (hook style, emoji), caption with 6–8 hashtags (#history #truestory #historytok #fyp + topic), pinned comment (a question), settings (AI label ON, not for kids, English, post 18:00–21:00 Germany), sources.
- Compress: `ffmpeg -i out/video.mp4 -c:v libx264 -preset slow -crf 23 -maxrate 8M -bufsize 16M -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart <slug>.mp4` (target under 40 MB).
- Put `<slug>.mp4` and `<slug>.txt` (= UPLOAD.md) in `reel-studio/deliveries/`, commit and push to the session branch.
- On the Mac: `mkdir -p ~/Desktop/PaperHistory && cd ~/Desktop/PaperHistory && curl -sfLO "https://raw.githubusercontent.com/victuspk/Prologie-/claude/github-repo-review-j3xaa2/reel-studio/deliveries/<slug>.mp4"` (same for .txt), then
  `osascript -e 'display notification "<title> — caption and pinned comment are in the .txt" with title "Paper History: new video ready" sound name "Glass"'`.
- Also SendUserFile the MP4 + UPLOAD.md, and commit the episode sources to `reel-studio/episodes/<nnn>-<slug>/`.

## v3 look (creator feedback, Dec 3): more hook, longer, cinematic motion
- **Length 70–85 s** (a full minute+), script 240–260 words; real drama: stakes in the first line, a ritual/quote line, a "part almost nobody knows" twist, a loop ending.
- **Voice matches the story**: male `bm_george` / `am_onyx` for epic survival/war, female `af_heart` / `bf_emma` for tender stories (`"voice"` in video.json).
- **Parallax backgrounds** (`kit/fx.js`): ask ChatGPT for a full 9:16 far layer (sky/storm) PLUS 16:9 cut-out strips on green (mountains, ice/ground, waves). Draw `skyLayer/stars/aurora/rays` BEFORE `cam()` (they stay far), strips/characters AFTER (they move with the camera). `strip()` sways/bobs; boats sit between two wave strips.
- **Living FX**: `snow` (3 depths), `aurora`, `rays`, `vignette`, kit `rain`; flashes for lightning.
- **Maps**: `slapIn` the map, `glowPin` (pulsing rings + label tag), `glowRoute` (glowing line + travelling spark) and a ship/boat icon riding the route (`along()` helper in episode 008).
- Characters with arms (pins) that wave/point; heads swap on story beats.
- Free ChatGPT can take ~5 min per image: run batches of at most 3–5 (background jobs stop after 30 min); gen.sh waits until ChatGPT is idle and finds the tab by URL. Always LOOK at each PNG (a slow answer can shift files by one).
- **Viral checklist (research, Dec 2026):** pick "sounds fake but isn't" true stories, ordinary people in extraordinary situations, bizarre or dark events; hook inside 3 s; 70–85 s; OPEN ON A BIG MOVE (e.g. camera starts at zoom 2.2 on a face and pulls out by 0.7 s, title slammed in with jolt + flash): om qa flags a "flat opening" otherwise.
- Never flip a rig with `scale: -1` (it turns it upside down); keep puppets facing front.

## Image quality rule (Dec 2026)
Cut-outs must match the rich ChatGPT look (ink outlines, watercolour shading, fabric texture, detailed faces) — never flat vector or dot eyes.
If ChatGPT's image quota is out, use Gemini in Safari: `~/Desktop/cloude/gen_gemini.sh <prompt.txt> <out.png>`. Gemini has no memory of the style, so every prompt starts with the full STYLE block from `~/Desktop/cloude/jk/q_girl.txt` ("rich storybook illustration of paper-and-felt cut-out puppets, high detail, confident dark-brown ink outlines, watercolour-and-coloured-pencil shading … NOT flat vector, NOT simple dot eyes"). Ask for character bodies with NO head (heads are separate pieces). Backgrounds (felt sky, canopy) are fine with the lighter felt style.
- Every episode generates its OWN backgrounds, foreground leaves and props in the same style as its characters, in the same batch. Never copy bg-*.png or leaves from an older episode: mixed styles look cheap. Ask for backgrounds with a clear floor in the bottom fifth so characters stand on it (no drawn ground bands).
- Rig neck seam: when the body piece has a neck stub, fade its alpha to 0 above the collar (cut_parts output, rows above where the collar widens) and draw the head BEFORE the body, so the head's neck tucks behind the collar. Otherwise the stub's cream paper rim shows as a line across the chin.
