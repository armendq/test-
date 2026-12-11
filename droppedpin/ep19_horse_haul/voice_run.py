"""voice_run.py <series>: runs ../../engine/voice3d.py with a local cache of the raw ElevenLabs audio (.ttscache/, not committed),
so a second run with another tempo or pause in voice.json spends no credits. The engine itself is unchanged."""
import sys, os, json, hashlib, runpy
E = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'engine')); sys.path.insert(0, E)
import tts
os.makedirs('.ttscache', exist_ok=True); _orig = tts._req
def _req(path, body=None, key=None, timeout=120):
    if path.startswith('/v1/text-to-speech') and body is not None:
        f = os.path.join('.ttscache', hashlib.sha1((path + json.dumps(body, sort_keys=True)).encode()).hexdigest() + '.mp3')
        if os.path.exists(f): return open(f, 'rb').read()
        d = _orig(path, body, key, timeout); open(f, 'wb').write(d); return d
    return _orig(path, body, key, timeout)
tts._req = _req
sys.argv = [os.path.join(E, 'voice3d.py')] + sys.argv[1:]
runpy.run_path(sys.argv[0], run_name='__main__')
