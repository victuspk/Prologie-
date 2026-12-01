# Reel Studio

The goal: 4–5 animated English Shorts a day on viral niches (history first), uploaded automatically.

This folder holds every repo from the two video-editing videos plus the BitsLogic pipeline, pinned to exact commits.

```bash
node reel-studio/install.mjs      # clone all repos into reel-studio/vendor/, link skills into .claude/skills/
```
Then start a new Claude Code session in this repo to load the 12 skills. `vendor/` and `.claude/skills/` are not committed, because several repos don't allow republishing their code.

## Where each repo fits

| Stage | Repo | What it gives us | Verdict |
|---|---|---|---|
| Manager | BitsLogicReelAutomation | Research, hooks, strategy, script, fact check, approval, YouTube upload, replies, analytics | **Core.** Needs the bug fixes listed in `reel-agent-notes/` |
| Animation engine | explainroo | Script plus scenes become an MP4: Kokoro voice, word timing, 9:16, built-in checks | **Core.** Replaces the private tech-shorts |
| Animation (characters) | rossark-motion | Rules so characters breathe, blink and follow through instead of sliding like a slideshow | **Core** for character-led Shorts |
| Animation (look) | lemo-opuscar | 99 film styles; `comic-history`, `dark-documentary`, `map-explainer`, `newsreel`, `ukiyoe`, `papercut-red` and `shadow-puppet` suit history | **Very useful.** ⚠ Its STYLE.md files are CC BY-NC (non-commercial), so check before monetizing |
| Animation (shots) | video-shotcraft | 150 tuned Remotion shot recipes, beat cutting, CapCut export | Useful for transitions and openers |
| Animation (3D) | three.js + react-three-rapier + react-postprocessing | 3D scenes, physics (falling, crashing), glow, film grain, depth of field | Useful for a "3D look" with code |
| Animation (3D, real) | mcp-for-blender | Claude builds real 3D scenes in Blender: the closest to a Zack D. Films look done in code | Only on a machine with Blender and a GPU, not this container |
| Animation (realistic) | take-one (+ Higgsfield) | Writes prompts for Higgsfield images and video (Nano Banana, Seedance, Kling) and cuts the shots into a film | The **fastest route to a 3D/realistic look**, but costs Higgsfield credits per video |
| Animation (effects) | pixelfx | 244 pixel effects (fire, explosions, weather) | Only if we use a pixel-art style |
| Animation (copy a motion) | reanimate | Matches a motion from a reference clip frame by frame | Occasional use |
| Voice | explainroo (Kokoro) | Free English voices (54 to choose from) | **Core** |
| Voice (premium) | take-one → ElevenLabs | Cloned or designed voices | Optional, paid |
| Sound / SFX | earshot | 922 code-rendered sound effects, plus a check that sound lands on the picture | **Core** |
| Music sync | huashu-motion, librosa | Writes music first and cuts to the beat; beat detection | Useful |
| Editing / QA | video-director | Director rules plus `qa_video.py`: hook size, black frames, flashes, loop seam, loudness | **Core.** Our Frame Check agent |
| Editing / finishing | video-shotcraft | CapCut (JianYing) draft export for hand edits | Optional |
| Upload | BitsLogic publish agent | YouTube resumable upload, scheduled `publishAt` | **Core.** Needs your OAuth client |
| Prompts / ideas | awesome-opus5-5-videos, opus-video-prompts | 700+ prompts for viral code-made videos, including a line-art history recap | Reference |
| Not for us | argo (app demos), claude-animation-base (uses Anthropic's mascot; workflow is reusable) | — | Installed but not used |

## Facts that shape the plan
- **The Zack D. Films look is realistic 3D.** Code-drawn animation (Canvas, SVG, three.js) can't fully reach it. The realistic options are Blender (needs your machine) or AI video models through Higgsfield (credits per clip). Code styles like `comic-history` are free and unlimited.
- **YouTube upload quota:** each upload costs 1,600 of the default 10,000 daily API units, so the default allows at most 6 uploads a day. 4–5 fits, with little room for other calls. You can apply to Google for more.
- **YouTube's "inauthentic / mass-produced content" policy** can block monetization of templated channels. Varying each video and keeping the facts checked matters.
- **Cost and time:** every video is built by Claude writing code (Opus recommended by these tools), so 4–5 a day is a real amount of Claude usage and several hours of rendering.
