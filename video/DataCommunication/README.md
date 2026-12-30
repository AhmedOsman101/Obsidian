# Data Communication Lecture Videos

Study videos generated strictly from the vault lecture notes at `/home/othman/Documents/obsidian/src/College/yearThree/firstTerm/DataCommunication/Lectures/`, rendered with **Bloodshot** (Blood) and narrated with **pocket-tts**.

All outputs are `1920x1080` @ `30 fps` H.264 video with `48 kHz` stereo AAC audio (`loudnorm=I=-16:TP=-1.5:LRA=7`).

## Inventory

| Lecture | Sections | Duration | Size | Output |
|---|---:|---:|---:|---|
| Lecture 1 | 7 | 231.92 s (3m 51s) | 13.1 MB | `Lecture-1/Lecture-1.mp4` |
| Lecture 2 | 10 | 419.92 s (6m 59s) | 24.1 MB | `Lecture-2/Lecture-2.mp4` |
| Lecture 3 | 10 | 493.82 s (8m 13s) | 24.3 MB | `Lecture-3/Lecture-3.mp4` |
| Lecture 4 | 13 | 777.22 s (12m 57s) | 37.7 MB | `Lecture-4/Lecture-4.mp4` |
| Lecture 5 | 10 | 584.12 s (9m 44s) | 27.2 MB | `Lecture-5/Lecture-5.mp4` |
| Lecture 6 | 10 | 698.02 s (11m 38s) | 32.3 MB | `Lecture-6/Lecture-6.mp4` |
| Lecture 7 | 9 | 549.52 s (9m 09s) | 25.9 MB | `Lecture-7/Lecture-7.mp4` |
| **Total** | **69** | **3754.55 s (62m 34s)** | **184.6 MB** | |

Each `Lecture-N/` directory contains:

- `Lecture-N.mp4` — final concatenated video
- `blood/` — `dc_kit.blood` (shared palette, chrome, cards, typography, SFX writer) plus each section's `dc_lN_sK_*.blood` film source
- `scripts/` — plain-text narration scripts (`sK_*.txt`) fed to pocket-tts

## Pipeline

1. **Narration (TTS)**: pocket-tts HTTP server (`http://localhost:8000/tts`, started via `mask --maskfile /home/othman/opt/TTS/maskfile.md pocket-tts start --port 8000`), normalized with:
   ```bash
   ffmpeg -i raw.wav -af "loudnorm=I=-16:TP=-1.5:LRA=7" -ar 48000 -ac 2 norm.wav
   ```
   Sentence-boundary beat times were computed from the resulting `manifest.json` (`VOICE_START_MS=350`).

2. **Author & Verify** (from `/tmp/opencode/bloodshot-src`):
   ```bash
   BLOOD_CC="$PWD/target/cc-wrap.sh" ./scripts/bloodshot verify <film>
   ```
   Every section film passed `verify` with `CLEAN (0 findings)` and had 960x540 stills inspected before rendering.

3. **Render** (no timeout; `--no-dither` required):
   ```bash
   BLOOD_CC="$PWD/target/cc-wrap.sh" ./scripts/bloodshot render <film> /tmp/opencode/render/lN_sK.mp4 --no-dither
   ```

4. **Concatenate per lecture**:
   ```bash
   ffmpeg -nostdin -y -loglevel error -f concat -safe 0 -i lN_list.txt -c copy Lecture-N/Lecture-N.mp4
   ```

## Rebuilding a Single Section

Copy `Lecture-N/blood/dc_kit.blood` and the target `dc_lN_sK_*.blood` into `/tmp/opencode/bloodshot-src/src/examples/flagship/`, ensure the matching voice WAV exists at the path referenced in the film's `run()`/`main()` (under `/tmp/opencode/tts/lN/`), then verify and render with the commands above.

Note: rendering requires the `encode_ffmpeg.blood` filter ordering fix (`[amix]atrim=end=D,apad=whole_dur=D` rather than `apad,atrim`) for ffmpeg 9.x.
