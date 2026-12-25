# Living faces: how the data is made

In the game: `src/faces.js` (who has a living face now, which line is spoken, blinking, brows, moods), `src/face.js` (builds one face out of a person's own model, in `src/faceworker.js`), `src/facedata.js` (the points of every face), `voice/talk.json` (mood and mouth shapes of every recorded line). `?faces=0` switches it off.

The scripts were run in `/tmp/w` and keep those paths.

**A new or changed person**: put the unpacked model (`cast/<name>.txt` is base64 of a glb) in `/tmp/w/cast/<name>.b.glb`.
1. `fshots.mjs <name>` photographs the head from the front (`faces.html`), `lm.py` finds the eyes, brows and lips on the picture (MediaPipe Face Landmarker), `kr.mjs` notes which mesh holds the face, `params.py` writes `src/facedata.js`.
2. `all.mjs <name>` (in `f2.html`) draws eight expressions. Look at them: mouth corners, eyelids, seams beside the nose. Special cases in `params.py`: `f` glasses, `q` height of the lids, `n` strength of the brows, `u` room over the brows.

The boy Dukhe is measured after `boyFace` (src/dukhe23.js) has reshaped his head. `gjeans` has no living face: his model is broken round the mouth.

**A new or changed voice line**: add it to `voice/README.md`, give it a letter in `mood.json` (h happy, g gentle, s sad, w worried, f alarmed, a angry, q asking, t serious), then
1. `alall.py k 3` for k = 0, 1, 2 lines up the letters with the sound (`ctc.py` with the omnilingual ASR model, see project files `game/voice/gemini-raw/tools`),
2. `talk.py` writes `voice/talk.json`: three signs a key, time since the last key in 1/50 s (code - 35), shape (a e i o u, c other consonant, p closed lips, . rest; a capital raises the brows), strength 0-9 (over 8).
