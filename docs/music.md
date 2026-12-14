# Department of Death soundtrack

The [Suno session](suno.md) has the exact Style, exclusions and settings for each title. These are original instrumentals generated in Advanced mode with v6 on December 13, 2026. The download dialog showed Premier. Each title links to the selected recording using the ID embedded in its WAV. Keep those full mixes unchanged outside the public build. Creative approval and release rights review remain with the owner.

## Playback

The game uses 19 recordings. Promotion (06) and restructuring (07) interrupt the current music briefly, then return to the active room. The remaining 17 recordings supply the desk rotation and room loops.

| Cue | Automatic playback |
| --- | --- |
| 01–03 | Intake rotation |
| 04 | Records, archive, prior files and Accounting |
| 05 | Org chart |
| 08 | Elevator |
| 09 | Appeals and Legal |
| 10 | Personnel, Public Relations and Parallel Offices |
| 11 | Private office |
| 12 | Mailroom |
| 13 | Reincarnation and Heaven |
| 14 | Field Operations |
| 15 | Maintenance and Entropy |
| 16 | Hell and IT |
| 17 | Unlisted floor and Temporal Affairs |
| 18 | Divine Audit |
| 19 | Executive Suite |

**Shift → Soundtrack** overrides automatic selection for the session. **Music** controls the soundtrack and [expansion ambience](audio.md#expansion-room-ambience). **Sound** is the master switch. Playback starts after interaction and pauses when the game loses focus. See [music.ts](../src/music.ts) for track playback and [view.ts](../src/view.ts) for room selection.

## Masters

Each cue maps to `public/music/NN.mp3`. Time columns are seconds. Sources are stereo 48 kHz PCM. For each loop, retain the indicated interval, overlap the final 2.4 seconds with the opening 2.4 seconds using equal-power cosine and sine gains, then wrap to the first sample after the consumed opening. Choose intervals clear of fades and internal silence with similar rhythmic envelopes at each end. Limit sample peaks to 0.84 full scale before encoding at 128 kbps. For 06 and 07, trim leading silence, retain five seconds and apply short edge fades. Encode these at quality 4. All runtime files use FFmpeg libmp3lame at 48 kHz stereo.

All 17 loops passed decoded wrap-step, head/tail level and interior dropout checks. All 19 mixes passed the mono fold check. Loudness and true peak below are measured on the MP3s. These checks do not assess musical phrasing.

| Cue | Original WAV | Source s | Source bytes | Source interval | MP3 s | MP3 bytes | LUFS / dBTP |
| --- | --- | ---: | ---: | --- | ---: | ---: | ---: |
| 01 | [Death Is a Team Effort.wav](https://suno.com/song/f18888e7-fb4c-445f-ad1c-46ac787865c6) | 119.12 | 22884858 | 0.8–110.2 | 107.00 | 1713069 | -16.7 / -3.7 |
| 02 | [Lunch Is Deducted From Eternity.wav](https://suno.com/song/7d8a2f28-ab94-442a-b27c-3da757440e1e) | 127.56 | 24505338 | 12.4–118.8 | 104.00 | 1665069 | -16.4 / -4.9 |
| 03 | [The Night Shift Never Ends.wav](https://suno.com/song/04771c08-0cd0-444a-ab36-cda4cfea4d3c) | 119.56 | 22969338 | 9.6–108.7 | 96.70 | 1548333 | -16.5 / -3.8 |
| 04 | [Filed Under Unexplained.wav](https://suno.com/song/309e9142-45e4-48a8-bf5c-7567e869f089) | 119.60 | 22977018 | 1.1–114.7 | 111.20 | 1780269 | -16.7 / -4.5 |
| 05 | [Dotted Line Management.wav](https://suno.com/song/3a89e4cd-f792-4a2e-b166-3c54067b6925) | 119.60 | 22977018 | 0.7–113.6 | 110.50 | 1769133 | -16.2 / -4.8 |
| 06 | [Probation Extended.wav](https://suno.com/song/8d1359f9-e5ea-4e52-890c-d7bc9192c792) | 30.68 | 5904378 | Opening phrase | 5.00 | 82754 | -15.9 / -4.9 |
| 07 | [Your Position Has Been Eliminated.wav](https://suno.com/song/08ec0527-6cde-45f8-b0da-c34a9c0715b4) | 29.48 | 5673978 | Opening phrase | 5.00 | 90410 | -16.2 / -5.7 |
| 08 | [Going Down Eventually.wav](https://suno.com/song/0b4e47b1-197d-4fd7-b0b0-d14021430308) | 121.20 | 23284218 | 0.8–118.1 | 114.90 | 1839405 | -16.0 / -5.2 |
| 09 | [Objection Sustained Forever.wav](https://suno.com/song/6b4b1001-05c0-44e7-9fb7-667faa947eb5) | 119.96 | 23046138 | 2.5–114.2 | 109.30 | 1749933 | -16.4 / -5.0 |
| 10 | [Somebody Hired Dave.wav](https://suno.com/song/df2b6f04-b784-4f4f-bd66-d145ad82ec36) | 119.20 | 22900218 | 0.0–91.3 | 88.90 | 1423533 | -16.2 / -4.6 |
| 11 | [A Window at Last.wav](https://suno.com/song/7bc86a26-d740-49c2-ae12-1bbfdf2e037e) | 119.96 | 23046138 | 15.0–115.0 | 97.60 | 1562541 | -16.2 / -4.3 |
| 12 | [Please Allow Six Eternities.wav](https://suno.com/song/eb95518a-db1b-48b5-b06a-88a97c766021) | 119.76 | 23007738 | 1.1–111.5 | 108.00 | 1728813 | -16.3 / -3.9 |
| 13 | [Previously a Goose.wav](https://suno.com/song/27e38329-ba25-42e8-a35a-3f1e7027aeab) | 119.92 | 23038458 | 4.7–107.5 | 100.40 | 1607469 | -16.5 / -5.4 |
| 14 | [Mileage Is Reimbursable.wav](https://suno.com/song/005dea8b-0e58-469c-8888-202992f7e652) | 119.00 | 22861818 | 0.8–115.5 | 112.30 | 1797933 | -15.9 / -4.5 |
| 15 | [Warranty Expired in 1842.wav](https://suno.com/song/1089b54b-64b2-4998-84e7-33cdac27836b) | 119.60 | 22977018 | 2.0–113.8 | 109.40 | 1751469 | -16.6 / -4.8 |
| 16 | [Your Call Is Important to Us.wav](https://suno.com/song/c99aa338-74ac-4ae5-89f1-9a9bb28a2165) | 119.92 | 23038458 | 0.2–115.1 | 112.50 | 1801005 | -15.8 / -3.8 |
| 17 | [There Is No Fourth Basement.wav](https://suno.com/song/c50967ee-5735-4324-8da4-f0b2277ef950) | 119.56 | 22969338 | 0.4–111.7 | 108.90 | 1743405 | -16.3 / -4.6 |
| 18 | [In Triplicate We Trust.wav](https://suno.com/song/6f18a39c-45d6-417d-a5ac-5ce6f8f171aa) | 119.72 | 23000058 | 0.7–112.4 | 109.30 | 1749933 | -16.9 / -4.0 |
| 19 | [The Buck Stops Upstairs.wav](https://suno.com/song/4b54ffbc-703d-443a-a663-d70f4dcb1e8f) | 118.80 | 22823418 | 0.6–115.5 | 112.50 | 1801005 | -16.9 / -5.2 |

## SHA-256 checksums

| Cue | Source WAV | Runtime MP3 |
| --- | --- | --- |
| 01 | `9c9f98e583c07c617da413b3adb218d18148dfaac46a6f3719478dff9873df80` | `a708256126d2529c29cbc2c17da38c9091dcb00538d3f709fe0d0ce65592508a` |
| 02 | `92127e90b014cffbe40d3871ba0ae5e0f95811e660f12c92750ec2c6b57b5411` | `3c8103250c40f5030c811645c80a538cd89df71f3f2e073571a5f3620c92b926` |
| 03 | `d7e9b7dea96614b937ee76c9311669e868a6cfe8eeca58250574c183107ffcbe` | `a3b0f4a526a53d66c52c50176688b5d4d12e36047558085bd81ad480898534f5` |
| 04 | `c3a635de0853a6539b80f826e84706619cd5d3489f086921eb91d9a5d81dfc1b` | `943500d7788b4f04bb530d0f16cbc1521d97082987e0d41ec5782f3d5fed80de` |
| 05 | `cc3bbc68fd33617d4f0eeaddf16c98b384d91af15fb53c6f928172699efc6191` | `2ed5ddfdf1a0de9dca52db68396bcd79279fb82af125e89f96b080aaf9c80ba9` |
| 06 | `14c41f4e17079aea0ddea76f1d661b7ff2da4f77bbbb2779019403b236521a49` | `9b31f70cff4894e3331d9195f6cd77bc0fef2dcd1de53a999793f51989cb2261` |
| 07 | `da91b1d8906aabaaec3a571c8ed672fe4bc83bc44b3269219d32af027cbb8c42` | `3d3798098caf743c73995581312d70d26d7564c4aefc57cddbe66187b3329b5d` |
| 08 | `7ddd1950d8356f8de6fd1427e47b56eeed6eb2254336c633a7a92624efad24c1` | `dade1736a5b134dce9728787ea665284026a967bec8fb45ed3b27921e6193756` |
| 09 | `ed2dc1bf485c0cd0bfeeee7df4b757edacf82f2ba96f14a6708bbba02121ff32` | `7e210af0aabad48bba6cd79a783fc61383ea8c6b2b9b89857d66d247b37ccbf3` |
| 10 | `9c5932a3f236b5c035d8ea00622e2ba2e6cebafa62bc334bea3110cc67340966` | `1e0549db55110850cdd93b5b8e8bd325ab490a2ba4fa935686a179d4f0c64013` |
| 11 | `13ae7cf0f66cc84ba27953e42652da5d31dda37186ea85d4d7c7d862b7118bc5` | `01d64b212a9fffcfdd16c80394284ddeea736f0c768f684c9390e05b245cf136` |
| 12 | `f818a82ae21d1942fa7d4631241235eae8d08154018046c9f75dd6ee8d41a1dd` | `3dcdafa676d6c0ef34f1a5e2a38c82e24d6bfb66b75e2a50e9397e4f6cc2fbe0` |
| 13 | `6a79691a047fd67e5534129194d28b0004e91171a9563a034bfd7ba1b556cf95` | `2ecc33d9b0d4f648b56eed8bfd1c8f40cb6188278f88c48242e1ffa3c47a0022` |
| 14 | `373b388bce06c52a1a554958b08e67d5873d8b14f0a41e436278508f898d86b1` | `678c25e7116677fd47d4f7a7e3f04492cbc0492034ca2f284be4e29a464137ba` |
| 15 | `3a315cc1b1b53caec805b5ca20e236310f57b7ca2cba85d4c688d153b21f88f5` | `03b3ea28dd97e1e76730da471e609082035726b41ada20472331f2f7683567e2` |
| 16 | `c6cb429b7dddf83c428e307d6e5d203a0e5e4a8c9763197035c248fbe548086c` | `0988c14fade49df7de8ba330c655c10bb02b7d7c9203deba6f54ae4d8c7eb8c7` |
| 17 | `74cc281f930ad200d35dcd49b5dae8a6320144a01071fbcd49f56bcd3781e7e7` | `3334167bddf216464adc7252d8e071368dd706c94a58cb480aaa53058925eff8` |
| 18 | `e7b74191086f2793aeb1998b2324f0f4ca08f037f115ec21940ab037305d68a7` | `e11386e5720e39297198bd570369faa83fe62a69e9e452eb7a42740bdf254db1` |
| 19 | `1dae3a8b930a3e1882f0085b8a2f05d7e3fe730c619d77f6d2ee4cd3f7d268f9` | `e1cb932878484219d12654025e807ec643e53d65ab5762e8eef2cd6c48760da7` |
