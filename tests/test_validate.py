import json, sys, unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
import validate


def good():
    return {"title": "t", "sources": ["https://example.com"], "scenes": [
        {"text": "One short sentence.", "setting": "kitchen", "action": "think", "props": ["warning"]}] * 6}


class ScriptRules(unittest.TestCase):
    def test_valid_script_has_no_errors(self):
        self.assertEqual(validate.validate_script(good()), [])

    def test_scene_count(self):
        d = good(); d["scenes"] = d["scenes"][:3]
        self.assertTrue(any("scenes" in e for e in validate.validate_script(d)))

    def test_long_scene_is_rejected(self):
        d = good(); d["scenes"][0] = dict(d["scenes"][0], text="word " * 14)
        self.assertTrue(any("words" in e for e in validate.validate_script(d)))

    def test_missing_sources(self):
        d = good(); d["sources"] = []
        self.assertTrue(any("sources" in e for e in validate.validate_script(d)))

    def test_unknown_setting_action_and_prop(self):
        d = good(); d["scenes"][0] = dict(d["scenes"][0], setting="moon", action="fly", props=["banana"])
        errs = validate.validate_script(d)
        self.assertEqual(len([e for e in errs if "scene 1" in e]), 3)

    def test_param_and_icon_props(self):
        d = good(); d["scenes"][0] = dict(d["scenes"][0], props=["clock:fast", "thermometer:0.5", "icon:siren", "icon:nope"])
        errs = validate.validate_script(d)
        self.assertEqual(len(errs), 1)
        self.assertIn("nope", errs[0])

    def test_meta_title_length(self):
        self.assertTrue(validate.validate_meta({"title": "x" * 61, "description": "d", "tags": ["a"]}))


class ExampleScripts(unittest.TestCase):
    def test_every_script_in_repo_is_valid(self):
        files = [p for p in (ROOT / "scripts").glob("*.json") if not p.name.endswith(".meta.json")]
        self.assertTrue(files)
        for p in files:
            with self.subTest(script=p.name):
                self.assertEqual(validate.validate_file(p), [])


if __name__ == "__main__":
    unittest.main()