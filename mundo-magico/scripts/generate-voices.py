"""Records Pipo's fixed phrases with Kokoro-82M (Apache-2.0) into public/audio/pipo/.

Usage: pip install kokoro-onnx soundfile; download kokoro-v1.0.onnx and voices-v1.0.bin from
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0, then
    python scripts/generate-voices.py <folder with the two files>
Needs ffmpeg with the rubberband filter. The model is not part of the web app.
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import soundfile
from kokoro_onnx import Kokoro

root = Path(__file__).resolve().parent.parent
models = Path(sys.argv[1])
kokoro = Kokoro(str(models / 'kokoro-v1.0.onnx'), str(models / 'voices-v1.0.bin'))
phrases = json.loads((root / 'src/audio/phrases.json').read_text())
voices = json.loads((root / 'src/audio/voices.json').read_text())
for profile, voice in voices.items():
    for key, text in phrases.items():
        samples, rate = kokoro.create(text, voice=voice['model'], speed=1.0, lang='es-419')
        with tempfile.NamedTemporaryFile(suffix='.wav') as wav:
            soundfile.write(wav.name, samples, rate)
            chain = f"rubberband=pitch={voice['shift']}:tempo={voice['tempo']},loudnorm=I=-16:TP=-1.5"
            out = root / f'public/audio/pipo/{profile}-{key}.mp3'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav.name, '-af', chain, '-ar', '24000', '-ac', '1', '-b:a', '48k', str(out)], check=True)
