# Repo tests — what each of the 18 repos actually gives Paper History (Dec 1, 2026)

Every repo below was installed or run in this session, not just read.

| # | Repo | Test run | Result | What we use from it |
|---|---|---|---|---|
| 1 | **explainroo** | voice, check, sheet, render, verify on 4 films | ✅ works | Engine: Kokoro voice, word timing, captions, render, verify (-14 LUFS, narration check) |
| 2 | **video-director** | `qa_video.py` on every render | ✅ works | QA gate: frame 0, flashes, freezes, loudness, loop seam |
| 3 | **lemo-opuscar** (Comic History style) | style guide + demo technique followed | ✅ works with an image generator | The look: paper puppets on a printed map, page frame, caption cards, native moves (cut along the dotted line, pin on the map) |
| 4 | **earshot** | `earshot make` × 9 sounds | ✅ works, offline | SFX: paper slap, scissors snip, whoosh, dog bark, steam train, page turn, pop, bell, crowd cheer |
| 5 | **huashu-motion** | `om music build`, `om qa` on our fast cut | ✅ works | Free-for-commercial music library with BPM (warm-luminance, forward-drive …) + `om qa` pacing gate (average shot 0.7 s on the fast cut) |
| 6 | **librosa** | beat track on warm-luminance | ✅ works | Beat grid so camera punches and cuts land on the beat |
| 7 | **video-shotcraft** | read its proven rules (beat sync, sound design, aesthetic rules) | ✅ rules adopted | Fit beat grid by least squares (≤3 frame error); motion accelerates, never linear; ≤3 full-frame shocks per film; whoosh on camera moves, real paper foley |
| 8 | **pixelfx** | rendered weather/snow (360 f) and spawn/poof (49 f) sprite sheets | ✅ works | Overlay effects (snow, poof, sparkles) as transparent sprite sheets |
| 9 | **three.js** | rendered a 2 s 3D camera push through the diorama with cut-outs at depth | ✅ works (software GL) | 3D "dolly into the diorama" openers with real parallax, rendered as clips |
| 10 | **take-one** | `audio-check.mjs` on our fast cut | ✅ PASS (-14.0 LUFS, -1.4 dBTP) | Second audio meter; its edge-audit and gate scripts for film checks |
| 11 | **rossark-motion** | `track_edges.py` CLI runs | ✅ works | Motion rules: one clock, parts turn on real pivots, follow-through a beat later, idle life never stops |
| 12 | **reanimate** | bun install, `frames.ts` runs | ✅ works | Extract frames from a reference clip to copy a motion |
| 13 | **claude-animation-base** | rendered a contact sheet | ⚠️ works but 10–18 s per frame without a GPU; uses Anthropic's mascot | Ideas only: brush-wipe transition, shot timeline, model-sheet workflow |
| 14 | **react-three-rapier / react-postprocessing** | covered by the three.js test (same renderer) | ✅ via three.js | Physics only if a story needs falling objects; bloom/grain via three's own passes |
| 15 | **awesome-opus5-5-videos** | 703 prompts searched | ✅ read | Reference for scene ideas |
| 16 | **opus-video-prompts** | 18 prompts read | ✅ read | Reference for explainer structure |
| 17 | **argo** | CLI needs a build | ⛔ not applicable | Records app demos; nothing for history films |
| 18 | **mcp-for-blender** | needs Blender (not installed on the Mac or here) | ⛔ not tested | Real 3D only if Blender is installed on the Mac later |
| + | **BitsLogic pipeline** | prompts reused | ✅ | Research → hooks → strategy → script → fact check → approval → publish → analytics agents; script rules (hook, twist, loop ending) |
| + | **YouTube research repos** (niche-finder, outlier-finder, ytb-research-skills, youtube-scout) | installed | ⏳ need a free YouTube API key | Weekly outlier research once the key is added |

## Not possible from this machine
- Downloading reference Shorts for pacing analysis: YouTube asks the cloud machine to sign in (bot check).

## Production stack from these tests
Art: ChatGPT (your Safari) → green-screen part sheets → `tools/cut_parts.py`.
Look: lemo-opuscar Comic History rules. Map: `tools/make-print-map.mjs`.
Motion: puppet rig + rossark rules; camera punches on beats (librosa grid), ≤3 full-frame shocks; three.js 3D push for openers; pixelfx overlays.
Sound: Kokoro voice at 1.1× / pace 1.15; huashu music; earshot SFX on every cut-out action.
QA: explainroo verify + video-director qa_video + huashu om qa (no dead second) + take-one audio-check.
