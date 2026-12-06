"""Retention snapshot for Ask Stickman (YouTube Analytics API, read-only). Writes analytics_latest.csv (overwritten each run).
Never starts a consent flow. Per video: views, avg view duration (s), avg % viewed, subs gained, likes."""
import csv, sys, datetime as dt
from pathlib import Path
ROOT = Path(__file__).resolve().parent; SEC = ROOT / "secrets"; OUT = ROOT / "analytics_latest.csv"
SC = ["https://www.googleapis.com/auth/yt-analytics.readonly", "https://www.googleapis.com/auth/youtube.readonly"]
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request
from googleapiclient.discovery import build
p = SEC / "token_analytics.json"
try:
    c = Credentials.from_authorized_user_file(str(p), SC)
    if not c.valid and c.refresh_token:
        c.refresh(Request()); p.write_text(c.to_json(), encoding="utf-8")
    an = build("youtubeAnalytics", "v2", credentials=c, cache_discovery=False)
    r = an.reports().query(ids="channel==MINE", startDate="2026-10-01", endDate=dt.date.today().isoformat(),
        metrics="views,averageViewDuration,averageViewPercentage,subscribersGained,likes", dimensions="video",
        sort="-views", maxResults=200).execute()
    rows = r.get("rows", [])
    with OUT.open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f); w.writerow(["video_id", "views", "avg_view_sec", "avg_view_pct", "subs_gained", "likes"])
        for x in rows: w.writerow([x[0], x[1], round(x[2], 1), round(x[3], 1), x[4], x[5]])
    print("rows", len(rows))
except Exception as e:
    print("skip", type(e).__name__, str(e)[:300]); sys.exit(0)