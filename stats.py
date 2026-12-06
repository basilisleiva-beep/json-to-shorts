"""Daily stats snapshot for all uploads of your channel (Data API, read-only). Appends to stats_log.csv, writes stats_latest.txt.
Skips if a snapshot was taken < 20 h ago (use --force to override). Never prints secrets; never starts a consent flow."""
import sys, csv, datetime as dt
from pathlib import Path
ROOT = Path(__file__).resolve().parent; SEC = ROOT / "secrets"; LOG = ROOT / "stats_log.csv"; OUT = ROOT / "stats_latest.txt"
SC = ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube.readonly"]
NOW = dt.datetime.now().replace(microsecond=0)
if LOG.exists() and "--force" not in sys.argv:
    rows = list(csv.reader(LOG.open(encoding="utf-8")))
    if len(rows) > 1 and (NOW - dt.datetime.fromisoformat(rows[-1][0])) < dt.timedelta(hours=20):
        print("recent snapshot exists, skip"); sys.exit(0)
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request
from googleapiclient.discovery import build
out = []
for name, tok in (("channel", "token.json"),):
    p = SEC / tok
    try:
        c = Credentials.from_authorized_user_file(str(p), SC)
        if not c.valid and c.refresh_token: c.refresh(Request()); p.write_text(c.to_json(), encoding="utf-8")
        yt = build("youtube", "v3", credentials=c, cache_discovery=False)
        ch = yt.channels().list(part="contentDetails,statistics", mine=True).execute()["items"][0]
        up = ch["contentDetails"]["relatedPlaylists"]["uploads"]; subs = ch["statistics"].get("subscriberCount", "")
        ids = []; tok2 = None
        while True:
            r = yt.playlistItems().list(part="contentDetails", playlistId=up, maxResults=50, pageToken=tok2).execute()
            ids += [i["contentDetails"]["videoId"] for i in r["items"]]; tok2 = r.get("nextPageToken")
            if not tok2: break
        for k in range(0, len(ids), 50):
            for v in yt.videos().list(part="snippet,statistics,status", id=",".join(ids[k:k+50])).execute()["items"]:
                s = v["statistics"]
                out.append([NOW.isoformat(), name, v["id"], v["snippet"]["title"].replace(",", " "), v["snippet"]["publishedAt"], v["status"]["privacyStatus"], s.get("viewCount", 0), s.get("likeCount", 0), s.get("commentCount", 0), subs])
    except Exception as e:
        print("skip", name, type(e).__name__, str(e)[:120])
if out:
    new = not LOG.exists()
    with LOG.open("a", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        if new: w.writerow(["ts", "channel", "video_id", "title", "published_utc", "privacy", "views", "likes", "comments", "subs"])
        w.writerows(out)
    lines = [f"{NOW} snapshot"] + [f"{r[1]:12} {r[5]:8} views={r[6]:>5} likes={r[7]:>3} com={r[8]:>2} subs={r[9]:>3} | {r[3][:60]} | {r[4][:10]}" for r in sorted(out, key=lambda x: (x[1], x[4]))]
    OUT.write_text("\n".join(lines), encoding="utf-8"); print("\n".join(lines[:40]))
