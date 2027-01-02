# Sound credits

| Asset | Source | Creator | License | Attribution / redistribution |
|---|---|---|---|---|
| `public/audio/pipo/*.mp3` (synthetic speech) | [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) voices `ef_dora`, `em_alex`; ONNX files from [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) | hexgrad (model) | Apache-2.0 (model weights and voices) | Commercial use and redistribution allowed. The model itself is not shipped. |
| Effects, music, motor and rocket sounds | Generated at run time by the code in `src/` | This project | Project code | No third-party audio. |

Build tools only (not shipped): `kokoro-onnx` (MIT), eSpeak NG phonemiser (GPL-3.0), FFmpeg with Rubber Band.

- Text is phonemised as `es-419` (Latin American: «z» and «c» sound like «s»). The voices are the model's Spanish voices; they are **not** certified as Mexican or any specific accent.
- The «niña», «niño» and «cartoon» profiles are adult synthetic voices raised in pitch. No real child was recorded, cloned or imitated.
- Nothing from Mixkit, Freesound, OpenGameArt, Kenney, Piper or XTTS is included.
- Phrases without a recording use the speech voice built into the device.

Regenerate with `scripts/generate-voices.py`.
