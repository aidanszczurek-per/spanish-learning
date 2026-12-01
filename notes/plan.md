# Spanish practice app ("¡Vamos!") — plan

**Status (30/11/2026):** Stages 1, 2 and 3 DONE (Stage 3 in v0.4.0, 01/12/2026; ¿Qué es? pictures still emoji). Next: Stage 4. The layout became: app at the repo root (`index.html`, `js/`, `content/`), notes in `notes/`, the checker is `node Tools/check_content.mjs` (not Python), and the engine builds conjugations from rules (109 verbs) instead of full tables.

## Context
Aidan just finished a month of B1 classes at Lacunza – International House San Sebastián and wants to keep learning over Christmas in the UK. They want a fun, game-based HTML app in the style of Fabled Foes (one big HTML page, content as data, docs folder, CLAUDE.md), built in the new folder `C:\Users\Aidan\Repos\spanish-learning`. The class style to copy: one topic per day, gap-fill worksheets, matching, speaking practice, and quick games (pass the bomb with verbs; noughts and crosses where you win a square by conjugating, and a miss lets the other player steal it). The app should have bots at different difficulty levels, a home screen and a daily plan.

Level and topics: B1, Spain Spanish (vosotros included). Grammar: present subjunctive (querer/esperar que with two subjects, ojalá, emotions), por vs para, pluscuamperfecto (había hecho/puesto), preterite vs imperfect. Vocab: medical (otorrinolaringólogo...), parties and hosting, the city (advantages and disadvantages: museos, la vida nocturna...), daily situations.

Answers given: all four games in the first build; speaking uses the mic (Web Speech API, es-ES, free in Edge and Chrome); laptop + phone, hosted on GitHub Pages; the repo rename comes later as its own task.

## Structure (new repo `spanish-learning`)
- `app/index.html`: the whole app (home, games, plan), with no build step and no libraries. It reuses the Fabled Foes habits: a phone layout that needs no scrolling, tap to select then tap again to confirm, a `?test` mode, and support for reduced motion.
- `app/content/*.js`: content as data, kept separate from code:
  - `verbs.js`: about 80 common verbs with full conjugation tables (present, preterite, imperfect, future, conditional, present subjunctive, pluscuamperfecto) and an irregular flag.
  - `grammar.js`: gap-fill items per topic: `{topic, sentence, answer, alts, why}`.
  - `vocab.js`: topic sets (medical, parties, house, travel, work, feelings...) with `{es, en, example}`.
  - `speaking.js`: speaking cards per topic: a prompt, follow-up questions, key words to listen for, and example answers.
  - `plan.js`: a "Day N" plan where each day has one topic (grammar + vocab) and a set of activities, like the Lacunza days.
- Progress is saved in `localStorage`: streak, accuracy per tense, weak verbs (missed verbs come back more often), and bot wins per difficulty.
- `docs/`: `design-doc.md` (games and rules), `content-guide.md` (how to add items), `code-map.md`, patch notes.
- `CLAUDE.md`: short notes in the same style as Fabled Foes (token budget, command sets with a full-path `cd`, no co-author lines).
- `Tools/check_content.py`: checks every content item (no duplicates, answers in the right form, verb tables complete).

## Games
1. **Tres en raya (noughts and crosses steal)**: a 3x3 board where each square holds a prompt (verb + person + tense). Answer right to claim the square. Miss it and the bot gets a chance to steal it. Bots: Fácil about 50% correct, Normal about 75%, Difícil about 90%. When a bot misses, it shows the wrong form it gave, so you learn from that too.
2. **La bomba (pass the bomb)**: a hidden random fuse (15–40 seconds). You and 2–3 bots take turns conjugating. A wrong answer keeps the bomb with you. Whoever holds it when it goes off loses a life. Bots answer at a speed and accuracy set by their difficulty.
3. **Rellena (gap-fill worksheets)**: 10 sentences per topic. Type the answer or pick it (multiple choice on phone). Accents are forgiven but pointed out. Each answer shows a one-line "why".
4. **Empareja (matching + vocab)**: tap pairs, Spanish to English or word to picture/emoji, for each vocab topic. Timed, with a best score kept.
5. **Habla (speaking)**: the app reads the prompt aloud (speechSynthesis), you answer out loud, and speech recognition writes down what you said. It then checks for the key words and target structures (for example a subjunctive after "espero que") and shows the example answers. A typing fallback is there if the mic is not available.

6. **Tarjetas (conjugation flashcards)**: a flashcard shows a verb (for example "poner"), then asks for it in several forms in a row: yo/preterite, nosotros/subjunctive, ellos/pluscuamperfecto... You type the form, or flip the card and mark yourself. A light spaced-repetition system brings missed forms back sooner. You can filter by tense, by irregulars only, or by your weak verbs. (This is the same genre as conjugation-drill apps; the look and name are our own.)
7. **¿Qué es? (name the picture)**: a picture appears and you name it in Spanish, by typing, saying it out loud with the mic, or picking from 4 on phone. Pictures come in topic sets that match how the classes worked, for example "La ciudad: ventajas y desventajas" (museos, la vida nocturna, el tráfico, la contaminación, el transporte público), medical, the party, the house, travel. Some pictures are whole scenes ("people having coffee in the evening" → la vida nocturna), and a follow-up asks for a short sentence ("¿Es una ventaja o una desventaja?").

**Pictures:** this is the one place where art really matters. My plan is the same workflow as the Fabled Foes card art:
- Each vocab item gets an art folder `app/img/<topic>/<id> <word>.png` with a placeholder (a large emoji on a coloured card), so the game works from day one.
- I write a list of image prompts per topic (`docs/image-prompts.md`, based on your existing art-style prompt, adjusted for real-life scenes). You generate the pictures in batches, drop them into the folders, and say "check the art" (the same routine as Fabled Foes: one file per folder, standard size, compressed for phone).
- No pictures from the web (licensing, and the style would not match).

Home: today's plan card ("Día 3: El subjuntivo con deseos + La fiesta"), tiles for each game, streak, weak spots, and a choice of topic or tense for any game.

## Publishing, updates and saving progress
- **One public repo, no password.** GitHub Pages serves the app straight from the repo (the app at the root, `index.html` + `content/`; project notes in `notes/`). There's no build step and no separate site repo.
- **Updating:** at the end of every task that changes files, I give Aidan ONE command set in the same style as Fabled Foes (`cd C:\Users\Aidan\Repos\spanish-learning`, `git add -A`, `git commit -m "..."`, `git push`) plus the check (wait 1–2 minutes, open the URL, Ctrl+F5). A build stamp on the home screen shows the version, so it's clear the update arrived.
- **Progress:** saved automatically in the browser (localStorage), with no login. To move it between laptop and phone, there's a **"Pasar progreso"** button that shows a short copyable code, which you paste on the other device. There's no server, nothing to set up, and nothing to leak.
- **Later, only if wanted:** automatic laptop↔phone sync with a name + PIN, using the same Firebase approach as Fabled Foes.

## Stages (one session each, /clear between; warn before any big step)
1. ✅ DONE 30/11/2026. Set up the repo, `CLAUDE.md` and docs; write the content files (verbs, grammar, vocab for 6–8 topics); build the home screen, Tres en raya and Rellena.
2. ✅ DONE 30/11/2026. Build La bomba, Empareja and Tarjetas, the daily plan and progress/weak-verb tracking.
3. Build Habla (mic + voice), the speaking cards for every topic, and ¿Qué es? with placeholder pictures and the image prompt list.
4. Phone polish, sounds and animations, publish to GitHub Pages (a new public repo; no password needed unless Aidan wants one), and an optional art pass. Art is not needed, since emoji and CSS do the job. A small number of generated pictures (topic cards, a bot mascot) can come later using the existing image-style prompt.

5. Extra games with a different twist (pick any; each about half a session):
   - **La subasta (grammar auction)**: you and the bots get 100 coins and bid on sentences you think are correct. Bad ones cost you. Trains error-spotting, with a betting tension.
   - **Hundir la flota (battleship)**: the grid's rows are subjects and its columns are verbs/tenses. To fire at a square you say or type that form, e.g. "nosotros + hacer (pretérito)" → "hicimos".
   - **El detective (mystery)**: a short whodunit set in Donostia. Witness statements use the pluscuamperfecto and past tenses ("cuando llegué, ya había salido"). Answer questions to work out who did it.
   - **¡Adivina! (reverse taboo)**: a bot describes a word without saying it ("Es un médico que mira los oídos, la nariz y la garganta...") and you guess it. Vocab practice through description, the way it happens in real conversation.
   - **El consejero (subjunctive advice)**: characters bring problems ("Mi casero no me devuelve la fianza"). Build advice with "te recomiendo que / es importante que / ojalá" and the right subjunctive form.
   - **Por o para (swipe)**: phrases fly in and you swipe left for por, right for para. The pace speeds up; it's a quick 60-second game.
   - **Dictado (listening)**: the app reads a sentence aloud at normal or slow speed, and you type it. It marks each word.
   - **Mi día en Donostia (choose your path)**: a story where each choice needs a correctly formed sentence. Wrong grammar leads to funny wrong outcomes.

## Verification
- `?test` mode with Playwright (Edge), as in Fabled Foes: one desktop 1366 screenshot and one phone portrait screenshot per new screen.
- `python Tools/check_content.py` passes.
- Bot accuracy checked by running 1,000 simulated answers per difficulty (about 50/75/90%).
- Aidan plays one round of each game on laptop and phone; the mic is tested in Edge on the laptop and in Chrome on the phone.
