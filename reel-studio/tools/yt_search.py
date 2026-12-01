import json, re, sys, time, subprocess, urllib.parse, statistics
OUT = sys.argv[1]
NICHES = {
 "weird history facts": ["weird history facts shorts", "history facts you didn't know shorts"],
 "alternate history what if": ["what if history animated shorts", "what if rome never fell shorts"],
 "maps & geography": ["geography explained map animation shorts", "why is this country shaped like this shorts"],
 "human body": ["what happens to your body if shorts animation", "human body facts animated shorts"],
 "space & scale": ["what if space animation shorts", "size comparison universe shorts"],
 "mythology stories": ["greek mythology story animated shorts", "norse mythology explained shorts"],
 "psychology facts": ["psychology facts animated shorts", "why your brain does this shorts"],
 "ancient engineering": ["how ancient people built shorts animation", "how was the pyramid built animation shorts"],
 "animal facts": ["animal facts animated shorts", "craziest animal abilities shorts"],
 "money & economics history": ["history of money explained shorts", "why things cost what they cost shorts"],
 "survival scenarios": ["how to survive animation shorts", "what would happen if you shorts animation"],
 "origins of everyday things": ["why do we do this origin shorts", "origin of everyday things shorts"],
 "dark history & disasters": ["dark history animated shorts", "worst disasters in history shorts animation"],
 "how things work": ["how it works animation shorts", "how does it actually work shorts 3d animation"],
}
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36"
def views_num(s):
    if not s: return None
    s = s.replace(",", "").lower()
    m = re.search(r"([\d.]+)\s*([kmb]?)\s*views?", s)
    if not m: return None
    n = float(m.group(1)); n *= {"k":1e3,"m":1e6,"b":1e9,"":1}[m.group(2)]
    return int(n)
def walk(o, out):
    if isinstance(o, dict):
        if "videoRenderer" in o:
            v = o["videoRenderer"]
            out.append({"type":"video","id":v.get("videoId"),"title":"".join(r.get("text","") for r in v.get("title",{}).get("runs",[])),
                        "channel":"".join(r.get("text","") for r in v.get("ownerText",{}).get("runs",[])),
                        "views":views_num(v.get("viewCountText",{}).get("simpleText") or "".join(r.get("text","") for r in v.get("viewCountText",{}).get("runs",[]))),
                        "age":v.get("publishedTimeText",{}).get("simpleText"),"length":v.get("lengthText",{}).get("simpleText")})
        if "shortsLockupViewModel" in o:
            v = o["shortsLockupViewModel"]; a = json.dumps(v)
            t = v.get("overlayMetadata",{}).get("primaryText",{}).get("content")
            sv = v.get("overlayMetadata",{}).get("secondaryText",{}).get("content")
            vid = re.search(r'"videoId": "([\w-]{11})"', a)
            out.append({"type":"short","id":vid and vid.group(1),"title":t,"channel":None,"views":views_num(sv),"age":None,"length":None})
        for x in o.values(): walk(x, out)
    elif isinstance(o, list):
        for x in o: walk(x, out)
res = {}
for niche, qs in NICHES.items():
    items = []
    for q in qs:
        url = "https://www.youtube.com/results?hl=en&gl=US&search_query=" + urllib.parse.quote(q)
        for attempt in range(2):
            h = subprocess.run(["curl","-s","-m","30","-A",UA,"-H","Accept-Language: en-US","-b","CONSENT=YES+1",url],capture_output=True,text=True).stdout
            i = h.find("ytInitialData = ")
            if i > 0: break
            time.sleep(6)
        if i < 0: print("blocked:", q, file=sys.stderr); continue
        d = json.JSONDecoder().raw_decode(h[h.find("{", i):])[0]
        found = []; walk(d, found)
        for f in found: f["query"] = q
        items += found
        time.sleep(3)
    seen = set(); uniq = []
    for it in items:
        if it["id"] and it["id"] not in seen and it["views"]: seen.add(it["id"]); uniq.append(it)
    res[niche] = uniq
    v = [x["views"] for x in uniq]
    if v: print(f"{niche:28s} n={len(v):3d} median={int(statistics.median(v)):>11,} top={max(v):>13,} >=1M:{sum(1 for x in v if x>=1e6):3d}", file=sys.stderr)
json.dump(res, open(OUT,"w"), indent=1)
