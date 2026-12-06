"""Usage: python build.py scripts\\<id>.json   -> out\\<id>.mp4 (script JSON uses scenes with text/setting/tod/action/props)"""
import sys, os, shutil, subprocess, json, glob
root = os.path.dirname(os.path.abspath(__file__)); os.chdir(root)
src = sys.argv[1]; sid = os.path.splitext(os.path.basename(src))[0]
shutil.copy(src, "script_stick.json")
subprocess.run([sys.executable, "tts.py"], check=True)            # Kokoro voice -> stickman/public/audio + src/props.json
os.makedirs("out", exist_ok=True)
cmd = ["npx.cmd" if os.name == "nt" else "npx", "remotion", "render", "src/index.ts", "Main", f"..\\out\\{sid}.mp4", "--crf=26", "--concurrency=4"]
chrome = os.environ.get("CHROME_PATH") or next(iter(glob.glob(r"C:\Program Files\Google\Chrome\Application\chrome.exe")), None)
if chrome and "--no-chrome" not in sys.argv: cmd += ["--browser-executable", chrome]
subprocess.run(cmd, check=True, cwd=os.path.join(root, "stickman"))

# loudness: volume only (target -14 LUFS), video stream copied, voice untouched
def normalize(path):
    ff = shutil.which("ffmpeg") or next(iter(glob.glob(os.path.expanduser(r"~\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg*\\ffmpeg-*\\bin\\ffmpeg.exe"))), None)
    if not ff:
        print("loudnorm skipped: ffmpeg not found"); return
    tmp = path[:-4] + ".norm.mp4"
    r = subprocess.run([ff, "-y", "-v", "error", "-i", path, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", tmp])
    if r.returncode == 0 and os.path.getsize(tmp) > 100000:
        os.replace(tmp, path); print("loudnorm applied")
    else:
        print("loudnorm failed, original kept")
        if os.path.exists(tmp): os.remove(tmp)

normalize(os.path.join(root, "out", sid + ".mp4"))
print("DONE", os.path.join(root, "out", sid + ".mp4"))
