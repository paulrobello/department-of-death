# Audio assets

The game combines four recorded effects, synthesized room cues and eight ambient loops with the [soundtrack](music.md#playback). [audio.ts](../src/audio.ts) manages the shared Web Audio context. [ambience.ts](../src/ambience.ts) generates the expansion loops.

The four MP3 one-shots were generated with the ElevenLabs Sound Effects API (`eleven_text_to_sound_v2`). The following provider notes cover those recordings.

## Provider and budget evidence

- Account usage probes before and after generation returned HTTP 200. The account usage counter rose by 33 and current overage remained zero. This is an account-wide observation.
- Official API pricing checked 2026-12-12: Sound Effects listed at $0.12/minute and described as royalty-free, with MP3 44.1 kHz or WAV 48 kHz output. [Pricing](https://elevenlabs.io/pricing/api?price.platform=api)
- Four requests were made, with requested durations totaling 3.25 seconds. No retries or paid overage were authorized or used. The response did not itemize the charge per effect.

## Original effect prompts

- `stamp-impact`: “A satisfying rubber office stamp slamming firmly onto a thick paper death certificate: short dry wooden knock, tight rubber compression, crisp paper movement, tiny mechanical release, immediate and punchy, no voice, no music, no long reverb” (`1.2s`, influence `0.75`)
- `critical-confirm`: “A sharp official approval chime for a death certificate stamp: two short bright bureaucratic metal clicks with a restrained low thump, crisp and urgent, no voice, no music, no reverb tail” (`0.8s`, influence `0.78`)
- `ui-click`: “A light 1960s office desk UI click: tiny paper tab flick and soft dry typewriter key tap, friendly and subtle, very short, no voice, no music, no reverb” (`0.55s`, influence `0.8`)
- `buy-confirm`: “A modest purchase confirmation sound for an office upgrade: two soft ascending wooden desk clicks and a tiny paper shuffle, pleasant and restrained, no melody, no voice, no music, no reverb” (`0.7s`, influence `0.8`)

Raw provider outputs are retained in ignored `.local/audio-raw/`. Runtime files in `public/sfx/` are separate MP3 derivatives encoded with FFmpeg `libmp3lame -q:a 4`.

## Runtime measurements

Runtime files decode as 44.1 kHz MP3. The stamp, critical, and buy cues are stereo. The UI click is mono after a deterministic downmix because the original stereo render had 3.2 dB single-speaker cancellation. Leading silence was trimmed to keep rapid input immediate, and tails were bounded for burst playback. `ffprobe` durations are `stamp-impact` 0.38 s, `critical-confirm` 0.31 s, `ui-click` 0.13 s, and `buy-confirm` 0.36 s. `ffmpeg volumedetect` measured max levels of -1.7 dB, -3.7 dB, -4.0 dB, and 0.0 dB respectively. The buy cue reaches 0 dB and should be checked in the live mix before release.

Runtime SHA-256: `stamp-impact` `7dfccfab25bdd57af69210a980b12d818fdad35b271ea1f83a85c7ca8a499a7b`; `critical-confirm` `ea246fee043e5332d69178ae0c21c24ba44fdad289593ea03fdec5beb1f510b6`; `ui-click` `9a0ec070eb165f85c57e910e0881a6f607009fb8e48f7bab3144c650181f8057`; `buy-confirm` `e3f898624c68d34d2d9d5d48b5b634010f1629d864129bb4008a92e877d1d9cd`.

`src/audio.ts` preloads all cues, resumes the AudioContext synchronously from `play`, varies playback rate and gain per activation, and adds a quiet offset stamp layer for tactile weight. A Chrome Web Audio probe recorded a peak of 0.839 during ten rapid stamps and a purchase, and zero on a muted stamp. Listening feedback and final music balance are pending.

## Room interactions

Room transitions and controls use brief synthesized sound effects. `playRoom` maps the existing `data-floor` ids (including `appeals`, `field-operations`, `mailroom`, and `executive-suite`) to dry triangle-tone pairs or triads, each under 0.3 seconds. Unknown ids use the existing UI click. These tones share the existing context, mute gate, and suspend/resume lifecycle and do not fetch additional assets.

## Expansion room ambience

The eight expansion floors share existing scores and have separate original 12-second mono soundscapes. The deterministic source is `src/ambience.ts`. The game synthesizes one 16 kHz buffer when a room opens. No external samples, service calls or paid generation are involved. The music and master sound controls both silence the loop. Departing a room stops its source. Losing focus suspends the context and releases the current loop.

| Floor | Sound | Sample peak, dBFS | RMS, dBFS |
| --- | --- | ---: | ---: |
| Accounting | Adding machine and receipt | −32.2 | −56.2 |
| Legal | Gavel and paper | −31.6 | −57.5 |
| IT | Relay and connection chime | −34.0 | −59.1 |
| Public Relations | Press camera shutters | −31.1 | −57.8 |
| Heaven | Scattered chimes | −37.8 | −54.4 |
| Temporal Affairs | Clock escapement | −32.7 | −58.5 |
| Parallel Offices | Paired typewriters | −32.7 | −55.5 |
| Entropy | Furnace and falling parts | −32.5 | −55.4 |

Values are for isolated buffers before mixing. The unit tests check unique content, DC offset, peak, RMS and silent loop boundaries. The browser test observes actual Web Audio loop starts and stops. Final mix preference remains a playtest question.
