"""Validate a video script (scripts/<id>.json) and its meta file before building."""
import json
from pathlib import Path

SETTINGS = {"kitchen", "office", "bathroom", "study", "bedroom", "living", "outdoor", "abstract", "dark", "street", "gym"}
ACTIONS = {"idle", "type", "drink", "setglass", "jog", "throat", "dizzy", "shock", "slump", "think", "point", "wave",
           "lift", "sleep", "phone", "eat", "facepalm", "shrug"}
SIMPLE_PROPS = {"warning", "eyes", "sun", "clock", "brain", "heart", "drops", "dropdark", "beaker", "zzz"}
PARAM_PROPS = {"clock", "battery", "calendar", "thermometer"}   # name:value
MAX_WORDS = 13
ICON_DIR = Path(__file__).resolve().parent / "stickman" / "public" / "icons"


def validate_script(data):
    """Return a list of problems (empty list = valid)."""
    errs = []
    for key in ("title", "sources", "scenes"):
        if key not in data:
            errs.append(f"missing '{key}'")
    if not data.get("sources"):
        errs.append("no sources: every number needs a checkable source")
    scenes = data.get("scenes", [])
    if not 6 <= len(scenes) <= 8:
        errs.append(f"expected 6-8 scenes, got {len(scenes)}")
    for i, sc in enumerate(scenes, 1):
        words = len(sc.get("text", "").split())
        if not sc.get("text"):
            errs.append(f"scene {i}: empty text")
        if words > MAX_WORDS:
            errs.append(f"scene {i}: {words} words (max {MAX_WORDS})")
        if sc.get("setting") not in SETTINGS:
            errs.append(f"scene {i}: unknown setting {sc.get('setting')!r}")
        if sc.get("action") not in ACTIONS:
            errs.append(f"scene {i}: unknown action {sc.get('action')!r}")
        for p in sc.get("props", []):
            errs += _check_prop(i, p)
    return errs


def _check_prop(i, prop):
    if prop.startswith("icon:"):
        if not (ICON_DIR / (prop[5:] + ".svg")).exists():
            return [f"scene {i}: icon {prop[5:]!r} not found"]
        return []
    name, _, value = prop.partition(":")
    if name in SIMPLE_PROPS and not value:
        return []
    if name in PARAM_PROPS:
        try:
            float(value)
        except ValueError:
            return [] if name == "clock" and value == "fast" else [f"scene {i}: bad value in prop {prop!r}"]
        return []
    return [f"scene {i}: unknown prop {prop!r}"]


def validate_meta(meta):
    errs = []
    if len(meta.get("title", "")) > 60:
        errs.append("title longer than 60 characters")
    if not meta.get("description"):
        errs.append("missing description")
    if not meta.get("tags"):
        errs.append("missing tags")
    return errs


def validate_file(path):
    path = Path(path)
    errs = validate_script(json.loads(path.read_text(encoding="utf-8")))
    meta = path.with_suffix(".meta.json")
    if meta.exists():
        errs += validate_meta(json.loads(meta.read_text(encoding="utf-8")))
    return errs


if __name__ == "__main__":
    import sys
    bad = 0
    for f in sys.argv[1:]:
        problems = validate_file(f)
        bad += bool(problems)
        print(f, "OK" if not problems else problems)
    sys.exit(1 if bad else 0)