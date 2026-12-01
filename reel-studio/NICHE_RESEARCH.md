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
