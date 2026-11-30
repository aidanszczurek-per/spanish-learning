# ¡Vamos! · Spanish practice (B1)

A small web app for practising Spanish the way a good class feels: one topic a day, quick games, lots of conjugating, and bots to play against.

**Play:** https://aidanszczurek-per.github.io/spanish-learning/ (works on laptop and phone; progress is saved in the browser).

## Games
| Game | What you do |
|---|---|
| 🃏 Tarjetas | A verb card: give 3 forms of it. Missed forms come back sooner (spaced repetition). |
| ⭕ Tres en raya | Noughts and crosses against a bot. Conjugate to win a square; miss, and the bot can steal it (and the other way round). |
| 💣 La bomba | Pass the bomb with 1 to 3 bots by conjugating correctly. It explodes at a random moment. 3 lives. |
| ✏️ Rellena | Gap-fill worksheets (subjunctive, por/para, pluscuamperfecto, past tenses, future/conditional) with a one-line "why". |
| 🧩 Empareja | Match words to English or to pictures, by topic (medical, party, city, flat-hunting, travel, work, emotions, restaurant). |
| 🎙️ Habla, 🖼️ ¿Qué es? | Coming in Stage 3 (speaking with the microphone; name the picture). |

Bots: Fácil (~50% right), Normal (~75%), Difícil (~90%).

## The plan
20 days, one topic each (like a Lacunza day): flashcards, a worksheet, vocab matching and a game. Finish all four to unlock the next day. After day 20 it loops.

## Files
- `index.html`: the whole app · `js/core.js`: conjugation engine, answer checking, bots
- `content/`: verbs, gap-fill sentences, vocab, the plan (add content here)
- `notes/`: design doc, code map, content guide, plan, patch notes
- `Tools/check_content.mjs`: checks all content and 180+ verb forms (`node Tools/check_content.mjs`)
- `Tools/test_app.py`: plays every game in a browser (Playwright, Edge)
