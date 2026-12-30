# Data Communication Lecture Videos

Study videos generated strictly from the vault lecture notes at
`/home/othman/Documents/obsidian/src/College/yearThree/firstTerm/DataCommunication/Lectures/`,
rendered with **Bloodshot** (Blood) and narrated with **pocket-tts**.

All outputs are `1920x1080` @ `30 fps` H.264 video with `48 kHz` stereo AAC audio
(`loudnorm=I=-16:TP=-1.5:LRA=7`).

## Layout

```
video/DataCommunication/
├── outputs/            final lecture videos
│   ├── Lecture-1.mp4
│   ├── ...
│   └── Lecture-7.mp4
├── Lecture-N/
│   ├── blood/          dc_kit.blood + dc_lN_sK_*.blood film sources
│   └── scripts/        sK_*.txt narration scripts (pocket-tts input)
└── README.md
```

## Inventory (v2)

| Lecture | Sections | Duration | Output |
|---|---:|---:|---|
| Lecture 1 | 7 | 293.12 s (4m 53s) | `outputs/Lecture-1.mp4` |
| Lecture 2 | 10 | 513.62 s (8m 33s) | `outputs/Lecture-2.mp4` |
| Lecture 3 | 10 | 607.62 s (10m 07s) | `outputs/Lecture-3.mp4` |
| Lecture 4 | 13 | 944.32 s (15m 44s) | `outputs/Lecture-4.mp4` |
| Lecture 5 | 10 | 718.02 s (11m 58s) | `outputs/Lecture-5.mp4` |
| Lecture 6 | 10 | 854.72 s (14m 14s) | `outputs/Lecture-6.mp4` |
| Lecture 7 | 9 | 661.92 s (11m 01s) | `outputs/Lecture-7.mp4` |
| **Total** | **69** | **4593.34 s (76m 33s)** | |

Durations are recorded by `ffprobe -show_entries format=duration`; they shift whenever the
TTS pace or pauses change (see below).

## Pipeline (v2)

1. **Narration (TTS) — per sentence.**
   `pocket-tts` HTTP server (`http://localhost:8000/tts`, started via
   `mask --maskfile /home/othman/opt/TTS/maskfile.md pocket-tts start --port 8000`).
   Each narration script is split into sentences; each sentence is synthesised separately,
   slowed with ffmpeg `atempo=0.90`, and joined with **700 ms** of silence between sentences
   (loudnorm applied after joining). This produces `/tmp/opencode/tts/lN_v2/manifest.json`
   with the exact `start_ms` of every sentence — **reveal beats are set from these starts**
   so visuals land the instant the matching sentence begins.
   Script: `/tmp/opencode/tts/gen_v2.sh <lecture>`.

2. **Author & Verify** (from `/tmp/opencode/bloodshot-src`):
   ```bash
   BLOOD_CC="$PWD/target/cc-wrap.sh" ./scripts/bloodshot verify <film>
   ```
   Every section film passes `verify` with `CLEAN (0 findings)` and 960x540 stills are
   inspected before rendering.

3. **Render** (no timeout; `--no-dither` required):
   ```bash
   BLOOD_CC="$PWD/target/cc-wrap.sh" ./scripts/bloodshot render <film> /tmp/opencode/render_v2/lN_sK.mp4 --no-dither
   ```

4. **Concatenate per lecture** into `outputs/`:
   ```bash
   ffmpeg -nostdin -y -loglevel error -f concat -safe 0 -i list_lN.txt -c copy outputs/Lecture-N.mp4
   ```

## Typography & shared kit (`dc_kit.blood`)

Custom fonts are registered in user face slots `16..=255` via `Scene.fonts` and
`bloodshot.dc_kit.dc_fonts()`:

| Slot(s) | Purpose | Font |
|---|---|---|
| `16–20` | UI / body, headings, medium, semibold, bold, italic | `InterNerdFontPropo-*.otf` (carries Nerd Font glyphs) |
| `21–22` | mono / mono bold (code, units, tables) | `JetBrainsMonoNF-*.ttf` |
| `23` | math formulas | `DejaVuMathTeXGyre.ttf` |

Helpers: `draw_chrome_v2` (Inter chrome), `rise_math` / `rise_math_sub` (DejaVu Math with
true lowered subscripts), `rise_glyph` (Nerd Font glyphs instead of hand-drawn icons),
`draw_rail` (split-panel), `rise_stat` (big number block), `draw_ticker_band`.

Bloodshot pins user fonts (no per-glyph fallback), so every glyph on screen must exist in
the chosen face.

## Rebuilding a single section

Copy `Lecture-N/blood/dc_kit.blood` and the target `dc_lN_sK_*.blood` into
`/tmp/opencode/bloodshot-src/src/examples/flagship/`, ensure the matching normalized voice
WAV exists (`/tmp/opencode/tts/lN_v2/...`), then verify and render with the commands above.
Regenerate its voice with `/tmp/opencode/tts/gen_v2.sh <lecture>` (delete the cached
manifest entry to force re-synthesis).

### Notes

- `exact_advance(...)` returns 0 when called during scene construction (fonts are not yet
  registered). Measure text with `bloodshot.text_w(...)` inside `Painter::draw` instead.
- The ffmpeg 9.x filter ordering in `src/host/encode/encode_ffmpeg.blood` must be
  `[amix]atrim=end=D,apad=whole_dur=D` (not `apad,atrim`).
