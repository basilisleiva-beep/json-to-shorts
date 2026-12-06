import json, os, asyncio, time, math, re
import edge_tts
from mutagen.mp3 import MP3
VOICE = os.environ.get("ALEX_VOICE", "en-US-AndrewNeural")
s = json.load(open("script_stick.json", encoding="utf-8-sig")); os.makedirs("stickman/public/audio", exist_ok=True)
fps = 30; pad = 0.35; scenes = []
async def gen(text, path):
    for attempt in range(5):
        try:
            await asyncio.wait_for(edge_tts.Communicate(text, VOICE, rate="+0%").save(path), 45); return
        except Exception as e:
            print("retry", attempt, e); time.sleep(3)
    raise RuntimeError("edge-tts failed")
for i, sc in enumerate(s["scenes"]):
    p = f"stickman/public/audio/s{i}.mp3"; asyncio.run(gen(sc["text"], p))
    d = MP3(p).info.length
    scenes.append({**sc, "frames": max(int(math.ceil((d + pad) * fps)), int(math.ceil(float(sc.get("minSec", 0)) * fps))), "audio": f"audio/s{i}.mp3"})
# icons: props "icon:<name>" -> stickman/public/icons/<name>.svg (400x400 viewBox), inlined so render never waits on loading
icons = {}
for sc in scenes:
    for pr in sc.get("props", []):
        if pr.startswith("icon:"):
            name = pr.split(":", 1)[1]
            path = os.path.join("stickman", "public", "icons", name + ".svg")
            if not os.path.exists(path):
                raise RuntimeError("missing icon: " + path)
            svg = open(path, encoding="utf-8").read()
            svg = re.sub(r"<\?xml[^>]*\?>", "", svg).strip()
            icons[name] = svg
json.dump({"title": s["title"], "icons": icons, "scenes": scenes}, open("stickman/src/props.json", "w", encoding="utf-8"))
print(round(sum(x["frames"] for x in scenes) / fps, 1), "sec", len(icons), "icons")
