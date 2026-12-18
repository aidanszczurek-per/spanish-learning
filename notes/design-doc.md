# Design doc

## Idea
Keep up B1 Spanish over the holidays with the feel of a Lacunza class day: one topic per day, a mix of quick exercises, and games where a mistake costs you something. Playable alone, against bots.

Level and focus: B1, Spain Spanish. Grammar: present subjunctive (querer/esperar que with two subjects, ojalá, emotions and advice, no creo que), por vs para, pluscuamperfecto, indefinido vs imperfecto, perfecto vs indefinido (Spain), futuro and condicional. Vocab topics: medical, organising a party, the city (advantages and disadvantages), flat-hunting, travel, work, emotions and character, restaurant.

## Answer checking (all games)
- Typed answers ignore capitals, extra spaces, punctuation and a leading subject pronoun ("yo hablé" = "hablé").
- A missing accent or ñ counts as right but shows "✓ Casi" with the correct spelling. Ajustes → "Acentos estrictos" makes it wrong instead.
- Every verb answer is recorded per form (verb + tense + person): right/wrong counts and a spaced-repetition box (0 to 5, next due now, 10 min, 1, 3, 7, 21 days). Forms missed often are "Mis débiles".

## Help bar (all typing games)
Answering is by options only in every game (since 2026-12-18 · v0.6.0; typing and 🧩 Raíz were dropped because typing felt like admin). Options are shown by default. The **🙈** button in the header (next to the sound) hides them behind **👀 Ver opciones** from the next question, so you think first; tap 👀 in the header to show them again. It resets to shown every time a game starts. La bomba (timed) never hides them (`H.noHide`, no 🙈 button). Tap an option, tap again to confirm. The text box and accent keys stay hidden; a right option answer counts like any other (moves the form up a box). When two options differ only by an accent the hint says ⚠️ Ojo con la tilde, and a right answer with an accent gets ¡bien la tilde! 👏.
- **Raíz:** 4 stem chips (right stem + believable wrong ones: other persons, near tenses, the "regularised" form, invented stem-change slips) and 4 ending chips (other persons, other verb class). Tap a stem then an ending, or type the rest, then OK. Compound tenses: auxiliary chips + participle chips.
- **Opciones:** 4 whole forms, tap twice to answer. A right answer here does not move the form up a spaced-repetition box.
- Rellena (typed) gets half-word prefixes and its own wrong options.
- **Repaso (Tarjetas):** after a wrong answer or "No lo sabía", 📖 Repaso shows the whole tense line by line with English ("yo vi · I saw"), then the same question again (the retry is not recorded).
- **La bomba** shows the prompt big: person | infinitive | tense.

## Example sentences
Built, not hand-written: each verb has 3 complements (`ex`), each tense 3 frames with a time marker or lead-in (pres: normalmente / los fines de semana / a menudo; pret: ayer / el sábado pasado / el verano pasado; impf: de pequeño / todos los veranos / cuando sonó el móvil; fut: mañana / la semana que viene / seguro que; cond: con más tiempo / en un mundo ideal / me dijeron que; perf: hoy / esta semana / ya; plus: cuando llegué, ya / nunca… antes / pensaba que; subj: ojalá / quiero que / cuando…, avísame). States (`cls:'st'`) use ahora / todavía / ¿no? and cuando vivía en Londres / antes / en aquella época; accidents (`cls:'acc'`) use siempre / a menudo / casi nunca and negative wishes. Subjects: yo/tú/nosotros/vosotros dropped, él/ella a name (Ane, Iker, Marta, Jon), ellos mis amigos / padres / compañeros; English "you guys" for vosotros. The checker builds all 5,232 forms × 3 rotations.

## Bots
| Level | Right | Thinks for | Tres en raya tactics |
|---|---|---|---|
| Fácil | ~50% | 2.6–5.2 s | picks well 25% of the time |
| Normal | ~75% | 1.8–3.6 s | 65% |
| Difícil | ~90% | 1.1–2.3 s | 95% (win, block, centre, corner) |
A bot's wrong answer is a believable mistake: the regular form of an irregular verb ("poní"), the wrong person, a nearby tense, or a missing accent. Bots are Aidan's Lacunza classmates, each with a drawn SVG face (`FACE` + `BOTNAMES` in index.html): Jessica, Maieta, Hanna, Brian and Jim come up 3x as often as Stephan and Havana (`pickBots`, no repeats). The player's face is `ME` (ginger).

## Games
**Tarjetas (flashcards).** A session of 6–16 verbs, 3 forms each, played mixed: one form of every verb (shuffled), then the second forms, then the third, never the same verb twice in a row. The card shows "1 de 3" next to the dots for that verb. Type the form, or "No lo sé · ver" to see it and mark yourself. After each answer (right, wrong or "No lo sé") the card shows 3 example sentences with the asked form in bold and natural English below; "📋 Ver la tabla" swaps to the whole tense table (the choice stays for the session). Forms due for review (missed before) come first. Options: tenses, verbs (all, regular, irregular, my weak ones), number of cards.

**Tres en raya (noughts and crosses with steals).** Each square holds a prompt (verb · person · tense). You are ✕. Choose a square and conjugate: right wins it. Wrong: the correct form shows and the bot tries to steal that square; if it also misses, the square gets a new prompt. Then the bot takes its normal turn. If the bot misses on its turn, you get to steal it, then take your own turn. Who starts alternates between games. Results per level are kept.

**¿Quién eres? (home screen).** A row of faces: Aidan (default) and the 7 classmates. Tap one to play as them (`S.me`); you show as "Tú" with that face, they never come up as a bot, and Aidan joins the bots instead.

**La bomba (pass the bomb).** You and 1–7 bots (up to the whole class; with 5+ players the faces shrink so everyone fits), 3 lives each. Whoever holds the bomb conjugates; right passes it on, wrong gives a new prompt (you keep the bomb). The fuse is random (15–40 s) and hidden; the ticking never speeds up. Explosion = lose a life, and that player starts the next round. Players always stand round a dashed circle (Tú at the bottom). The bomb is thrown to a random other player (not just the neighbour; slightly more likely to land on players with more lives, weight = lives + 2) in an arc, or jumps there under reduced motion. You win if you are the last one standing; the game ends when you lose your last life.

**Rellena (worksheets).** 10 sentences from one grammar topic (or "Mezcla"). Type the answer or choose from 4 (tap, then tap again to confirm; default is Elegir on every device). After each: the filled sentence and a one-line why. Sentences you got wrong before come back first. Best score per topic is kept.

**Empareja (matching).** Up to 18 words from one vocab topic, in rounds of 6. Tap a Spanish word, then its English (or picture). A wrong pair costs +3 s. Best time per topic and mode is kept.

**Habla (speaking).** 5 cards from one vocab topic (`content/speak.js`). The question is read aloud (speechSynthesis, es-ES; off when the sound is off). Step 1: pick the answer that fits from 3 (one of the card's `ex` + one `ex` each from 2 other cards that fail this card's key groups, so they cannot also be right); tap, tap again. Step 2: the right answer is shown and read aloud; read it yourself with 🎙️ Dilo (SpeechRecognition, es-ES). Each word turns green (heard) or red (missed); 70%+ = said, retries allowed, Siguiente always available. Complete = picked right and said (no mic: picked right). Best per topic `hab:<topic>`. Free speech was dropped because recognition of open answers was too unreliable.

**¿Qué es? (name the picture).** 10 words from one vocab topic. The picture is `img/<topic>/<img>` when the word has an `img` field, otherwise its emoji on a coloured card. Answer by typing (article optional; the help bar works), by saying it (🎙️ in the answer row) or by picking from 4 (tap, tap again). City words then ask "¿Es una ventaja o una desventaja?" for an extra point. Results count in the same word stats as Empareja; best % per topic (`qe:<topic>`). Image prompts: `notes/image-prompts.md`.

**Indefinido o imperfecto (⏳).** 10 of the ~108 sentences in `content/pasado.js`, each with one gap and the verb in brackets. Two buttons showing the two conjugated forms (e.g. fuimos / íbamos) with the tense name small underneath (tap, tap again). Then the gap fills with the right form, the English translation and a one-line why. Sentences you missed come first next time, then new ones, then ones you got right (`S.pas[id]` = {ok, bad}); best score in `S.best.pasado`. Rule for new sentences: only add one if exactly ONE form is clearly the most natural (hard cases: saber/conocer/querer/poder changing meaning, `hubo`/`había`, `iba a`, counted times, "toda la noche", time of day).

**Como un nativo (🗣️).** 6 of the English sentences in `content/natural.js`. The Spanish sits below with the easy parts shown and the tricky parts as gaps, filled in Spanish order; the English words for the current gap are highlighted. Think of the Spanish first, then 👀 Ver opciones: 3 choices, the natural one, the word-for-word copy, and a small grammar slip (tap, tap again). After each gap: feedback and a one-line why, then straight to the next gap; Siguiente after the full sentence. Against one bot (setup: bot difficulty), which scores each gap with its accuracy (its misses would be the copy). Missed sentences come first next time (`S.nat[id]`); best % in `S.best.natural`. Rule for new content: the copy and the slip must never also be natural Spanish.

## The plan
`content/plan.js`: 20 days, each with a title, tenses, a grammar topic, a vocab topic and a game (Tres en raya or La bomba, alternating). Since v0.5.9 the plan is hidden: Aidan preferred just the games, so the home screen is a "Juegos" heading, the game tiles, ¿Quién eres? and Ajustes (no day box, no streak line; the Progreso screen went in v0.6.2). `plan.js` and `S.plan` are kept in case it comes back.

## Saving and devices
The link is shared with friends, so each visitor's settings, character and practice data are saved only in their own browser (`localStorage`, key `vamos.v1`). No accounts, no server, nothing shared between people. Ajustes says so ("🔒 Solo en este dispositivo") and has one "Empezar de cero" button. The move-progress code and the Progreso screen were removed in v0.6.2.

## Coming next
Stage 3 is built (v0.4.0); the pictures for ¿Qué es? are still emoji until Aidan generates them. Stage 4: phone polish, sounds, publishing checks. Stage 5: extra games (see `plan.md`).

**Full screen.** Header button (`#fs`, `fsToggle`/`fsDraw` in index.html): gold, glowing and pulsing "⛶ Pantalla completa" when windowed; in full screen it becomes "✕ Salir", which flashes red every 6 s. Hidden where the browser has no Fullscreen API (iPhone Safari).
