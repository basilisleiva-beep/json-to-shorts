"""YouTube uploader: Data API, private upload with a scheduled publish time (PUBLISH_TZ, PUBLISH_HOUR).

Usage (from the repo root):
  python upload.py auth                      # one-time browser consent
  python upload.py list                      # what is ready / done
  python upload.py up <stem> [--dry]         # upload one video, e.g. 2026-11-12_power-outage-fridge
  python upload.py next [--dry]              # upload every ready video not yet uploaded (max 3 per run)

A video is "ready" when out/<stem>.mp4 and scripts/<stem>.meta.json both exist.
meta.json: {"title": "...", "description": "...", "tags": ["..."], "publish_date": "YYYY-MM-DD" (optional, default = date in stem)}
Never prints secrets. Ledger: uploaded.json.
"""
import os, sys, json, re, datetime as dt
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent
SECRET = ROOT / "secrets" / "client_secret.json"
TOKEN = ROOT / "secrets" / "token.json"
LEDGER = ROOT / "uploaded.json"
SCOPES = ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube.readonly"]
ATHENS = ZoneInfo(os.environ.get("PUBLISH_TZ", "UTC")); PUBLISH_HOUR = int(os.environ.get("PUBLISH_HOUR", "18"))
MAX_PER_RUN = 3


def creds():
    from google.oauth2.credentials import Credentials
    from google.auth.transport.requests import Request
    c = None
    if TOKEN.exists():
        c = Credentials.from_authorized_user_file(str(TOKEN), SCOPES)
    if c and c.valid:
        return c
    if c and c.expired and c.refresh_token:
        c.refresh(Request())
        TOKEN.write_text(c.to_json(), encoding="utf-8")
        return c
    from google_auth_oauthlib.flow import InstalledAppFlow
    flow = InstalledAppFlow.from_client_secrets_file(str(SECRET), SCOPES)
    c = flow.run_local_server(port=0, prompt="consent", open_browser=True)
    TOKEN.write_text(c.to_json(), encoding="utf-8")
    return c


def ledger():
    return json.loads(LEDGER.read_text(encoding="utf-8")) if LEDGER.exists() else {}


def save_ledger(d):
    LEDGER.write_text(json.dumps(d, indent=2, ensure_ascii=False), encoding="utf-8")


def ready():
    out = []
    for m in sorted((ROOT / "scripts").glob("*.meta.json")):
        stem = m.name[: -len(".meta.json")]
        if (ROOT / "out" / f"{stem}.mp4").exists():
            out.append(stem)
    return out


def publish_at(stem, meta):
    d = meta.get("publish_date") or re.match(r"(\d{4}-\d{2}-\d{2})", stem).group(1)
    local = dt.datetime.fromisoformat(d + f"T{PUBLISH_HOUR:02d}:00:00").replace(tzinfo=ATHENS)
    return local, local.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")


def upload(stem, dry=False):
    led = ledger()
    if stem in led:
        print(f"skip {stem}: already uploaded ({led[stem]['video_id']})")
        return
    meta = json.loads((ROOT / "scripts" / f"{stem}.meta.json").read_text(encoding="utf-8"))
    mp4 = ROOT / "out" / f"{stem}.mp4"
    local, utc = publish_at(stem, meta)
    NOW = "--now" in sys.argv
    if (not NOW) and local <= dt.datetime.now(ATHENS) + dt.timedelta(minutes=15):
        print(f"skip {stem}: publish time {local:%Y-%m-%d %H:%M} is in the past. Set publish_date in meta.json.")
        return
    title = meta["title"][:100]
    print(f"{stem}: '{title}' -> {local:%Y-%m-%d %H:%M} {ATHENS.key} ({utc})")
    if dry:
        return
    from googleapiclient.discovery import build
    from googleapiclient.http import MediaFileUpload
    yt = build("youtube", "v3", credentials=creds(), cache_discovery=False)
    _ch = yt.channels().list(part="id", mine=True).execute().get("items", [])
    if not _ch or (os.environ.get("YT_CHANNEL_ID") and _ch[0]["id"] != os.environ["YT_CHANNEL_ID"]):
        print("ABORT: token does not belong to the channel set in YT_CHANNEL_ID:", [c["id"] for c in _ch]); return
    body = {
        "snippet": {
            "title": title,
            "description": meta["description"],
            "tags": meta.get("tags", []),
            "categoryId": "27",
            "defaultLanguage": "en",
            "defaultAudioLanguage": "en",
        },
        "status": {
            "privacyStatus": "public" if NOW else "private",
            **({} if NOW else {"publishAt": utc}),
            "selfDeclaredMadeForKids": False,
            "containsSyntheticMedia": True,
        },
    }
    media = MediaFileUpload(str(mp4), mimetype="video/mp4", chunksize=4 * 1024 * 1024, resumable=True)
    req = yt.videos().insert(part="snippet,status", body=body, media_body=media)
    resp = None
    while resp is None:
        status, resp = req.next_chunk()
        if status:
            print(f"  {int(status.progress() * 100)}%")
    led[stem] = {"video_id": resp["id"], "publish_at_utc": utc, "title": title,
                 "uploaded_at": dt.datetime.now(ATHENS).isoformat(timespec="seconds")}
    save_ledger(led)
    print(f"  done: https://youtu.be/{resp['id']}")


def main():
    a = sys.argv[1:]
    cmd = a[0] if a else "list"
    dry = "--dry" in a
    if cmd == "auth":
        creds()
        print("auth ok, token saved")
    elif cmd == "list":
        led = ledger()
        for s in ready():
            print(("DONE  " if s in led else "READY ") + s)
        print(f"ready total: {len(ready())}, uploaded: {len(led)}")
    elif cmd == "up":
        upload(a[1], dry)
    elif cmd == "next":
        todo = [s for s in ready() if s not in ledger()][:MAX_PER_RUN]
        if not todo:
            print("nothing to upload")
        for s in todo:
            upload(s, dry)
    else:
        print(__doc__)


if __name__ == "__main__":
    main()
