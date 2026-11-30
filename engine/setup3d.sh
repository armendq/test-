#!/bin/sh
# setup3d.sh: prepares a fresh session for the 3D pipeline (three.js in headless Chrome, Kokoro voice, Whisper word timing).
# Run once per session from the repo root:  sh engine/setup3d.sh
# Then, inside each episode folder:         npm i three@0.170.0
set -e
pip install --break-system-packages -q kokoro-onnx faster-whisper soundfile scipy pillow playwright numpy
python3 - <<'EOF'
import os, urllib.request
C = os.path.expanduser("~/.cache/kokoro"); os.makedirs(C, exist_ok=True)
for fn in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
    p = f"{C}/{fn}"
    if not os.path.exists(p):
        urllib.request.urlretrieve(f"https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/{fn}", p)
    print("kokoro", fn, os.path.getsize(p))
from faster_whisper import WhisperModel
WhisperModel("base.en", device="cpu", compute_type="int8"); print("whisper base.en ok")
EOF
if [ -x /usr/bin/google-chrome ]; then echo "chrome ok: /usr/bin/google-chrome"
else echo "Google Chrome missing. Try: python3 -m playwright install chromium, then set executable_path in render.py to that binary (or remove the argument)."; fi
for f in "Inter" "Crimson Text" "DM Sans"; do fc-list | grep -qi "$f" && echo "font ok: $f" || echo "font missing: $f (captions fall back to a default face; report it)"; done
command -v ffmpeg >/dev/null && echo "ffmpeg ok" || echo "ffmpeg missing"
command -v node >/dev/null && echo "node ok: $(node -v)" || echo "node missing"
