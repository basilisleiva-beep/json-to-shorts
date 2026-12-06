# JSON-to-Shorts pipeline

Turns a small JSON script into a vertical (9:16) explainer video and, optionally, uploads it to YouTube as a private video with a scheduled publish time.

![Demo: a few seconds of a video rendered from a JSON script](assets/demo.gif)

I built this to run a faceless Shorts channel on a schedule. This repo is the engine only: no channel data, no credentials, no generated media.

## How it works

1. **Script** (`scripts/<id>.json`): a title, sources, and 6-8 scenes. Each scene has one spoken sentence, a setting, a time of day, a character action and a few props or icons.
2. **Voice** (`tts.py`): generates one audio clip per scene with `edge-tts` and writes the timings the video needs.
3. **Render** (`build.py` + `stickman/`): a Remotion (React) project draws the scenes, captions and icons, and `ffmpeg` normalises loudness to -14 LUFS.
4. **Upload** (`upload.py`, optional): uses the YouTube Data API to upload as private, set a publish time, and flag the video as synthetic media. It aborts if the OAuth token does not belong to the channel in `YT_CHANNEL_ID`. Publish time comes from `PUBLISH_TZ` (default UTC) and `PUBLISH_HOUR` (default 18).
5. **Stats** (`stats.py`, `analytics.py`, optional): read-only snapshots of views, likes, average view duration and average percentage viewed per video.

## Script format

See `scripts/` for two complete examples (`*.json` is the video, `*.meta.json` is the title, description and tags for the upload). Props: `warning`, `eyes`, `sun`, `clock`, `heart`, `thermometer:<0-1>`, `calendar:<n>`, and `icon:<name>` for any SVG in `stickman/public/icons`.

## Validate a script

`validate.py` checks a script before you spend time rendering it: 6-8 scenes, at most 13 words per scene, at least one source, and only known settings, actions, props and icons.

```
python validate.py scripts/2026-12-15_christmas-tree-dries-out.json
python -m unittest discover -s tests
```

## Setup

```
pip install -r requirements.txt
cd stickman && npm install && cd ..
python build.py scripts/2026-12-15_christmas-tree-dries-out.json
```

The video is written to `out/`. Uploading needs a Google Cloud project with the YouTube Data API enabled and an OAuth client file at `secrets/client_secret.json` (never commit it; it is in `.gitignore`).

## Known limitations

- Developed on Windows. `build.py` looks for Chrome at the default Windows path; set `CHROME_PATH` to override.
- `edge-tts` uses an unofficial Microsoft service and can change or stop working. The voice step is isolated in `tts.py` so it can be swapped for another engine.
- Sound effects and a few background assets are not included. Add your own under `stickman/public/` or remove their references in `stickman/src`.
- Remotion has its own licence terms for companies. Check them before commercial use.
- Check the facts in every script yourself. The pipeline does not verify claims.