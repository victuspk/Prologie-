# Reel Agent: notes so far

Source project: https://github.com/Amanshakya-code/BitsLogicReelAutomation (public, Node.js, ~1,400 lines)
Status: reviewed, not yet run. Waiting for a second repo that makes the videos.

## What it is
An autonomous YouTube Shorts pipeline. It runs Claude Code headlessly (`claude -p`) as 14 agents.
State is kept in JSON files under `data/` (hook bank, content map, lessons, posted, one file per run so crashed runs resume).
Schedule: full pipeline daily at 06:00, plus a "tick" every 30 minutes (approvals, publish, replies, analytics).

## The 14 agents
| # | Agent | What it does |
|---|---|---|
| 1 | Research | Browser (Playwright) or YouTube API. Finds Shorts with >= 3x their channel's median views. Reads your channel stats, discovers up to 4 new channels. |
| 2 | Hooks | Saves the outliers' opening lines to hook-bank.json; adds their topics as "proven". |
| 3 | Strategy | Picks today's topic (topic, angle, twist, why) from content map + lessons + outliers + your performance. |
| 4 | Script | 12-16 lines, 170-210 words (~55 s), loop style, uses one of the top 5 hooks. |
| 5 | Fact Check | Web-searches every claim; a major error sends it back for a rewrite (max 2), then stops. |
| 6 | Style | Rotates 3 looks (box-world / neon / chapters) for A/B. Plain code, no AI. |
| 7 | Video | Claude (Opus) builds the episode in `../tech-shorts`: voice, music, scenes, contact sheet. |
| 8 | Frame Check | Fresh Claude inspects the contact sheet, fixes scenes (2 rounds), renders the MP4. |
| 9 | Cover & Caption | Title, description, tags, pinned comment, cover frame. |
| 10 | Approval | Telegram video with Approve / Edit (or local `node agent.mjs approve eNN`). |
| 11 | Publish | Uploads to YouTube as private, scheduled to go public; one per day. Manual-upload pack if no login. |
| 12 | Reply | Drafts replies to new comments in your voice (autoPost off by default); keyword -> guide link. |
| 13 | Analytics | After 3 days, compares to the median of your last 10 videos. |
| 14a | Remix | Hit (>= 3x): 3 new hooks, remake queued. |
| 14b | Lesson | Flop (<= 0.5x): one rule saved to lessons.json, used by Strategy and Script. |

## The blocker: agents 7-8
`tech-shorts` (the video engine) is the author's private project and can't be cloned.
What the pipeline expects from a video engine (the "contract"):
- `src/scripts.json` : `{ "eNN": { slug, title, lines[] } }`
- `node scripts/make-voice.mjs eNN` : narration (voice name `af_heart` = Kokoro TTS)
- `node scripts/make-audio.mjs` : background music (MOODS entry per episode)
- `src/ep/eNN.tsx` + `src/ep/index.ts` : Remotion scenes, registered
- `src/timing/eNN.json` : `{ lines: [{ s, e }] }` in seconds (used for the cover frame)
- `node scripts/sheet.mjs eNN 36` -> `out/review/eNN.jpg` (contact sheet)
- `node scripts/render.mjs eNN` -> `out/eNN-<slug>.mp4`
- Remotion composition id `eNN-<slug>`, 60 fps (used by `remotion still` for the cover)
- `HOW-THE-VIDEOS-ARE-MADE.txt` : style guide Claude follows

Options considered: (1) build our own engine (Kokoro + Remotion), (2) Higgsfield AI clips (uses credits),
(3) use your own MP4s and skip 7-8, (4) ask the author for access.
**Chosen next step:** the user will provide another repo that makes videos; combine it with this pipeline via the contract above.

## What the user needs to provide
Required: channel name, @handle, niche, audience, 3-5 search terms, a voice sample for replies; ~1 min/day to approve; Claude usage (Opus for video is the costly part).
Optional: YouTube API key (API research), YouTube OAuth client ID+secret (auto upload, replies, analytics),
Telegram bot token + chat ID (phone approvals), guide link. Keys go through a secure form, never chat.

## Code review findings (to fix when combining)
1. No lock: overlapping ticks / daily run can process the same run twice -> double upload. No timeout on spawned `claude`.
2. `lib/telegram.mjs`: shared `offset` means one episode's check consumes another's approval tap; any chat text becomes an edit request.
3. `lib/dashboard.mjs`: POST /api/approve and /api/cmd have no CSRF/Origin check; any website can approve or start runs.
4. Untrusted YouTube titles flow to the `work()` agent with `acceptEdits` + `Bash(node:*)` (arbitrary code). Narrow the allowlist.
5. `agents.mjs video()`: episode number becomes `e-Infinity` / `NaN` if scripts.json is empty or has odd keys.
6. `publish`: if upload succeeds and a later step throws, the next tick re-uploads. Save youtubeId first and skip if set.
Smaller: Windows-only (`start`, `schtasks`, shell quoting); `.env` parser keeps trailing spaces/inline comments; `key=undefined` sent without an API key; config has the author's hardcoded dates.

## Environment notes (this cloud container)
Available: Node 22, `claude` CLI, ffmpeg, headless Chromium (switch Playwright from `--browser chrome` to chromium).
The container is temporary, so the 06:00 / 30-min schedule won't persist here; daily use needs your own machine or a server.

## Video engine candidates (from the AI LABS video "Insane GitHub Repos To Actually 10x Claude Video Editing")
Source: https://www.youtube.com/watch?v=oTWUyW_bR-g (Nov 2, 2026, ~167K views). Read from the description only; transcript was not available.
| Repo | What it does | Fit for us |
|---|---|---|
| https://github.com/vincentsch/explainroo | Explainer videos: Kokoro voice (incl. Hindi), Whisper word timing, scenes drawn on each word, 9:16 Shorts, checks. MIT. | **Best fit: replaces tech-shorts (agents 7-8)** |
| https://github.com/win4r/video-director | Skill + QA scripts (check_timeline.py, qa_video.py: hook size, black frame, flashes, loop seam, loudness, contact sheets). MIT. | **Add as the frame-check / QA layer (agent 8)** |
| https://github.com/Leonxlnx/earshot | Checks whether sound lands on the picture | Optional later |
| https://github.com/talsiach/take-one | One line in, launch film/ad/music video out, with a reviewer | Not for explainers |
| https://github.com/alchaincyf/huashu-motion | Beat-cut launch films | Not for explainers |
| https://github.com/shreyaskarnik/argo | Records app demos with voiceover | Not for our niche |
| https://github.com/NiazMorshed2007/reanimate | Copies an animation into your project | Not needed |
| https://github.com/rossark0/rossark-motion-skill | Animates mascots/logos | Not needed |
Plan: agent 7 -> explainroo (script.md + scenes.js -> MP4); agent 8 -> explainroo check + video-director qa_video.py.
Network: this session now uses a personal environment "Prologie- (YouTube access)" that allows youtube.com.

## Second video: "These Free GitHub Repos Make Claude a Pro Video Editor"
Source: https://www.youtube.com/watch?v=rIkghx2WIoY (Make First Million - Badar Munir, Nov 14, 2026, ~82K views). Read from the description only.
These are style/effects add-ons for motion graphics, not complete video engines:
| Repo | What it does | Fit for us |
|---|---|---|
| https://github.com/lemomo-ai/lemo-opuscar | 99 film styles | Maybe later: more looks for the Style agent |
| https://github.com/Vincentwei1021/video-shotcraft | Launch-video shot patterns | Maybe later |
| https://github.com/librosa/librosa | Beat detection (Python) | Maybe later: cut scenes to the music beat |
| https://github.com/patch-gg/pixelfx | 244 pixel-art effects | Optional |
| https://github.com/mrdoob/three.js | 3D on the web | Optional (explainroo/video-director can use it) |
| https://github.com/pmndrs/react-three-rapier | Physics for React Three Fiber | Not needed |
| https://github.com/pmndrs/react-postprocessing | Glow and filters | Optional |
| https://github.com/ahujasid/mcp-for-blender | Claude controls Blender | Not for this container (needs Blender) |
| https://github.com/JohnHeibel/ClaudeAnimationBase | Hand-painted Claude mascot (Clawd) | Not needed; uses Anthropic's mascot |
| https://github.com/yihui-dev/awesome-opus5-5-videos, https://github.com/joeseesun/opus-video-prompts | Prompt packs | Reference for scene prompts |
Conclusion: does not change the plan. Engine = explainroo; QA = video-director; these can add style later.
