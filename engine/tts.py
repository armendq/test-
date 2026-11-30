"""tts.py: one speech function for every series.

  from tts import say, credits
  audio, sr = say("Text to speak.", "el:JBFqnCBsd6RMkjVDRZzb", speed=1.1)   # ElevenLabs voice id after "el:"
  audio, sr = say("Text to speak.", "af_bella", speed=1.15)                 # Kokoro voice (free, local)

Series voices live in engine/voices.json (no secrets). The ElevenLabs key is read from the environment variable
ELEVENLABS_API_KEY or from the file ~/.config/elevenlabs.key. The key never goes into the repo, a commit, a caption or a report.
If no key is found, the monthly credits run short, or the API fails, say() falls back to the series' Kokoro voice and prints
"TTS FALLBACK" with the reason: put that line in the run report, and never mix both engines inside one film (rebuild every
line of the film with the fallback voice instead).
"""
import json, os, subprocess, tempfile, urllib.request, urllib.error
import numpy as np, soundfile as sf

API = "https://api.elevenlabs.io"
MODEL = os.environ.get("ELEVENLABS_MODEL", "eleven_v4")   # v4 and v3 ignore the speed setting: use tempo for pace
RESERVE = 3000            # credits kept back so a film never stops in the middle
_k = None

def _key():
    k = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    p = os.path.expanduser("~/.config/elevenlabs.key")
    if not k and os.path.exists(p): k = open(p).read().strip()
    return k

def _req(path, body=None, key=None, timeout=120):
    r = urllib.request.Request(API + path, data=(json.dumps(body).encode() if body is not None else None),
                               headers={"xi-api-key": key or _key(), "Content-Type": "application/json", "Accept": "*/*"})
    with urllib.request.urlopen(r, timeout=timeout) as f: return f.read()

def credits():
    """(used, limit) of the current billing month, or None without a key."""
    if not _key(): return None
    d = json.loads(_req("/v1/user/subscription")); return d.get("character_count"), d.get("character_limit")

def eleven(text, voice_id, speed=1.0, stability=0.45, similarity=0.8, style=0.25, model=None, tempo=1.0):
    body = {"text": text, "model_id": model or MODEL,
            "voice_settings": {"stability": stability, "similarity_boost": similarity, "style": style, "use_speaker_boost": True,
                               "speed": float(min(1.2, max(0.7, speed)))}}
    mp3 = _req(f"/v1/text-to-speech/{voice_id}?output_format=mp3_44100_192", body)
    with tempfile.TemporaryDirectory() as td:
        a, b = os.path.join(td, "a.mp3"), os.path.join(td, "a.wav"); open(a, "wb").write(mp3)
        flt = ["-filter:a", "atempo=%.3f" % tempo] if abs(tempo - 1.0) > 0.004 else []      # pitch-preserving pace change, 0.8 to 1.25
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a, *flt, "-ac", "1", "-ar", "24000", b], check=True)
        x, sr = sf.read(b, dtype="float32")
    return x, sr

def kokoro(text, voice, speed=1.0):
    global _k
    from kokoro_onnx import Kokoro
    C = os.path.expanduser("~/.cache/kokoro")
    if _k is None: _k = Kokoro(f"{C}/kokoro-v1.0.onnx", f"{C}/voices-v1.0.bin")
    x, sr = _k.create(text, voice=voice, speed=speed, lang="en-us"); return np.asarray(x, dtype="float32"), sr

def usable(chars_needed):
    """True when the ElevenLabs key exists and the month still holds chars_needed plus the reserve. Call once per film."""
    try:
        c = credits()
        if not c or c[0] is None or c[1] is None: return False
        return (c[1] - c[0]) >= chars_needed + RESERVE
    except Exception as e:
        print("TTS FALLBACK: credit check failed:", type(e).__name__); return False

def say(text, voice, speed=1.0, fallback="af_bella", fallback_speed=None, **kw):
    """Speak one line. voice 'el:<id>' uses ElevenLabs, any other name is a Kokoro voice."""
    if voice.startswith("el:"):
        try:
            if not _key(): raise RuntimeError("no key")
            return eleven(text, voice[3:], speed=speed, **kw)
        except urllib.error.HTTPError as e:
            print("TTS FALLBACK: ElevenLabs HTTP", e.code)
        except Exception as e:
            print("TTS FALLBACK:", type(e).__name__, str(e)[:80])
        return kokoro(text, fallback, fallback_speed or speed)
    return kokoro(text, voice, speed)

def series(name):
    """Voice settings of one series from engine/voices.json."""
    return json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "voices.json")))[name]

if __name__ == "__main__":
    import sys
    print("key present:", bool(_key()), "| credits (used, limit):", credits())
    if len(sys.argv) > 2:
        x, sr = say(sys.argv[2], sys.argv[1], speed=float(sys.argv[3]) if len(sys.argv) > 3 else 1.0); sf.write("tts_test.wav", x, sr); print(round(len(x) / sr, 2), "s -> tts_test.wav")
