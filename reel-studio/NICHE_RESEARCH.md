# Niche research: animated English Shorts (Dec 1, 2026)

## Method
- YouTube search results (US, English) for 14 candidate niches, 2 queries each, about 50–90 videos per niche. View counts were read from the result pages.
- For the biggest hits: the channel, its subscriber count and the upload date. For breakout channels: their latest 48 Shorts, to see whether hits are consistent.
- Web sources for Shorts pay rates (RPM) and YouTube's monetization rules.
- Limits: search results favour popular videos, samples are small, and YouTube started blocking lookups partway through. Treat the figures as strong signals, not exact numbers.

## Results by niche (search sample)
| Niche | Median views | Top video | Videos ≥1M | Who wins | Fit for code animation |
|---|---|---|---|---|---|
| Weird history facts | 515,000 | 27M | 19 | Mostly big channels (Absolute History, 3.7M subs) | Good |
| How things work / engineering | 63,500 | 63M (Short) | 16 | Mid-size channels (JackThinkerz, 52K subs: median 47.5K per Short, 4 of 48 over 1M) | Good (three.js, blueprint/teardown styles) |
| Animal facts | 39,000 | 75M | 19 | Big real-footage channels (Natural Habitat, 6.3M subs) | Weak (real footage wins) |
| Maps & geography | 30,400 | 48M (borders) | 13 of 92 in a follow-up search | **New channels break out** (see below) | **Excellent** |
| Space & scale | 24,500 | 50M (long video) | 4 | Old long-form comparisons | Good |
| Mythology stories | 18,000 | 9.6M (long, TED-Ed) | 13 | Long-form and established channels | Good |
| Human body (inside-the-body) | 16,000 | 95M | 14 | **Small channels break out** (SyncNexis, 52.8K subs → 27M, Aug 2026) | Medium (2D organ characters fine, 3D anatomy hard) |
| Survival scenarios | 8,600 | 27M | 5 | Mixed, stick-figure and Roblox | Medium |
| Origins of everyday things | 3,849 | 21M (memes) | 5 | Meme channels | Medium |
| Psychology facts | 1,500 | 5.2M | 6 | Text-slideshow channels | Medium |
| Ancient engineering | 1,500 | 25M (old long) | 7 | Mixed; a 2.75K-sub channel got 1.3M in 2 weeks | Good |
| Dark history | 1,200 | 7.6M | 9 | Long-form story channels | Good |
| Alternate history ("what if") | 1,100 | 185K | 0 | Long-form | Good, but weak on Shorts |
| Money & economics history | 356 | 4.8M (kids, long) | 2 | Long-form | Good, but weak on Shorts |

## The standout: map curiosity Shorts
**@WorldJike** joined **May 9, 2026** and has **76 videos, 100K subscribers and 208M total views**. Its latest 48 Shorts have a median of **1.85M views**, every one is over 100K, and 38 are over 1M. Example titles: "Countries Inside Countries Inside COUNTRIES?!" (1.9M), "PREGNANT COUNTRIES!" (3.7M), "Can You WALK From South Africa to Chile?" (612K).
Border and size Shorts reach 48M, 14M, 13M and 9.1M views. Some channels in this space stay small (Geoview, 42K subs, median ~6K), so the format alone isn't enough: the hook and the curiosity angle decide.

## Money reality
- Shorts RPM: roughly **$0.02–$0.10 per 1,000 views** for most niches, with finance and tech highest and entertainment and gaming lowest ([AIR study of 274 channels](https://air.io/en/air-data-findings/what-is-youtube-shorts-rpm-in-your-niche-in-2026), [ytmoneycalculator](https://ytmoneycalculator.com/blog/average-youtube-rpm/)). Audiences outside the US/UK earn much less.
- So **10M Shorts views a month ≈ $200–$1,000**. Real money comes from also posting **long-form** (compilations and deep dives), which pays roughly 7–30× more per view.
- YouTube Partner Program entry (check the current Help Center page): 1,000 subscribers plus 10M Shorts views in 90 days, or 4,000 watch hours.
- The **inauthentic / mass-produced content** rule (renamed July 2025) blocks monetizing templated, repetitive videos with no original value. AI itself is allowed. There was an enforcement wave in Jan 2026 ([AIR timeline](https://air.io/en/monetization/youtube-monetization-policy-changes-2026-a-complete-dated-timeline)). Health and finance topics with AI narration get extra scrutiny.

## Recommendation
**Main channel: "History on a map".** It combines the two strongest signals: maps (new channels breaking out at about 1.85M median) and weird history (515K median in search).
- Example ideas: "Why does Chile look like this?", "Countries that disappeared", "How Rome grew, year by year", "The border drawn with a ruler", "Why Alaska belongs to the USA", "The country that's inside another country".
- Why it fits our tools: maps are the easiest thing to animate well in code (lemo-opuscar `map-explainer`, `satellite-briefing` and `newsreel`; explainroo scenes; video-director QA). It's cheap per video, so 4–5 a day is realistic. Facts can be checked by the Fact Check agent. A story told on top of the map makes each video more original than a plain geography list, which matters for the inauthentic-content rule.
- Long-form path: weekly 8–12 minute "history of X on a map" compilations for higher pay.

**Second channel later:** "How was it built / how it works" (the JackThinkerz model, with a steady ~50K median) or inside-the-body explainers (small channels breaking out, but health topics carry fact and policy risk).

**Avoid:** alternate-history and money Shorts (weak on Shorts), animal facts (real footage wins), and border topics that are politically disputed (Kashmir, Taiwan and similar: comment wars and possible restrictions).

---

# Part 2: emotional-connection niches (Dec 1, 2026)

Same method: 14 emotional niches, 2 YouTube searches each.

| Niche | Median views | Shorts median | Long median | Notes |
|---|---|---|---|---|
| Life-lesson animated short films | 11.6M | – | 11.6M | Classic CGI films (Pip 558M, The Bread 101M): studio quality |
| Sad / wholesome animated stories | 6.3M | 910K | 19.2M | Many top hits are **movie edits** (Inside Out 2, Ne Zha): copyrighted, not an option |
| **Kindness / karma stories** | **2.67M** | (short videos, ≤1 min) | – | Original animation channels: Onion Stories (61.5M), ONE MAN (115M) |
| Love & relationship stories | 1.45M | 812K | 3.95M | Mostly anime edits and memes |
| Underdog / motivational stories | 389K | – | 389K | **Day One Films** (see below) |
| Mental health / anxiety | 353K | 169K | 775K | Sensitive topic, advertiser-unfriendly |
| Childhood nostalgia | 341K | 181K | 452K | Often India-specific, low RPM |
| Relatable life animations | 226K | 226K | – | Artist-driven humour, hard to automate |
| School & teacher stories | 60K | | | |
| Animal rescue, pet loss, parents, grandparents, true inspiring stories | 1K–6K | | | Weak in search |

## Breakout channels
| Channel | Joined | Subscribers | Videos | Latest Shorts | Format |
|---|---|---|---|---|---|
| Onion Stories (@just-creeper) | Aug 2023 | 5.59M | 355 | median **432K**, 13 of 48 over 1M | 1-minute animated kindness / life stories |
| Packy Films (@packyfilm) | 2017 | 4.08M | 245 | median **1.85M**, 39 of 48 over 1M | Animation memes (kindness, cute) |
| Max Design Pro | 2020 | 280K | 629 | median 199K | Sad cartoon stories |
| **Day One Films** (@dayonefilmsofficial) | **Sep 27, 2026** | **115K** | 29 | 2.2M Short; long film "DISCIPLINE" 6.7M in 2 months | Animated motivational short films |

## Recommendation for niche 2: "Kindness and life-lesson stories"
Animated original stories where kindness, sacrifice or discipline pays off, with a twist at the end.
- **Shorts (45–60 s):** the Onion Stories model, a median of about 432K per Short.
- **Long (5–12 min):** the Day One Films model, animated life-lesson films. A new channel reached 115K subscribers in 2 months.
- **Tools:** rossark-motion (character acting), lemo-opuscar styles (`watercolor`, `ink-wash`, `crayon-world`, `papercut-red`, `shadow-puppet`), huashu-motion (writes the emotional score), earshot (SFX), Kokoro narration (optional; many top stories are music only). take-one + Higgsfield if we want more polished characters (credits).
- **Harder than maps:** characters need faces and acting, so expect more fix rounds per video.
- **Risks:**
  - Cute cartoon stories can be classed **"made for kids"**, which removes personalized ads and comments and cuts revenue. Keep the tone and themes aimed at teens and adults.
  - No movie edits (copyright).
  - Avoid mental-health advice (sensitive; extra AI scrutiny).
  - Every story must be original, not a reskin, because of the inauthentic-content rule.

## Comparing the two niches
| | History on a map | Kindness & life-lesson stories |
|---|---|---|
| Emotional pull | Curiosity | **Strong (tears, warmth, sharing)** |
| View ceiling | High (1.85M median for the top new channel) | **Higher** (432K–1.85M medians; 60–115M top Shorts) |
| Pay per view (RPM) | Low–medium (education skews to richer countries) | Low (broad global audience; made-for-kids risk) |
| Long-form fit | Good (compilations, deep dives) | **Very good** (short films) |
| Production with our tools | **Easiest** (maps, timelines) | Harder (characters, acting) |
| Policy risk | Disputed borders | Made-for-kids classification, originality |

## Upload plan (per channel)
2 Shorts a day + 1 long video every 2 days. For both channels that's 4 Shorts plus 1 long per day: about 5 uploads × 1,600 = 8,000 of the 10,000 daily API units on one Google Cloud project. It fits; a second project gives headroom.
