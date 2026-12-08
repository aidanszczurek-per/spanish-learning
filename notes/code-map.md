# Code map

Search this file for a feature before working on it.

## Files and load order
`index.html` loads, in order: `js/core.js` → `content/verbs.js` → `content/grammar.js` → `content/vocab.js` → `content/speak.js` → `content/pasado.js` → `content/plan.js` → the app script inside `index.html`. Content files use `var` globals (`VERBS`, `GRAMMAR_TOPICS`, `GRAMMAR`, `VOCAB_TOPICS`, `VOCAB`, `SPEAK`, `PASADO`, `PERF_RX`, `PLUS_RX`, `PLAN`). There is no build step.

## Conjugation engine (`js/core.js`)
- `CORE.conj(verb, tense, person)` returns one form. Tenses: `pres pret impf fut cond perf plus subj`; persons 0–5 = yo, tú, él/ella, nosotros, vosotros, ellos/ellas. `CORE.table(verb, tense)` returns all 6.
- Rules: regular endings (`END`); `sc` stem change in persons 0,1,2,5 (last matching vowel); -ir stem-changers raise e>i / o>u in preterite 3rd persons and subjunctive nosotros/vosotros (`irRaise`); `yo` irregular yo form, which also gives the subjunctive stem (tengo → tenga); `pretStem` strong preterite (hizo and -j stems → -eron handled); `futStem`; `pp` participle; `over` replaces a whole tense. Spelling changes in `ortho` (busqué, llegue, empiece, elijo, sigo); vowel stems take y in the preterite (leyó, construyó); participles of vowel stems get í (leído).
- Reflexive verbs end in `se` (ducharse): pronoun added in front of every form ("me he duchado").
- `CORE.isIrregular(v)`: has any irregular field. Used for the "Irregulares" filter and the bot's regularised mistakes.
- `CORE.check(input, answer, alts)` → `ok | accent | bad`. Strips punctuation, case, extra spaces, and a leading subject pronoun. `accent` = same letters without accents/ñ.
- `CORE.speakCheck(text, keys)` → one true/false per Habla key group; `CORE.keyLabel(k)` the short label shown.
- `CORE.BOTS` (acc, smart, think ms), `CORE.botTry(level, v, t, p, rnd)` → `{ok, said, right}`, `CORE.wrongAnswer`.

## App script (`index.html`)
- **Basics:** `BUILD` stamp; `TEST` (`?test`, `&seed=`, `&fuse=`), seeded `rnd`, `ri`, `pick`, `shuffle`, `esc` (escape all content into HTML), `$`, `$$`.
- **Timers:** always `later(fn, ms[, raw])` and `every(fn, ms)`; `screen()` clears them all (`clearTM`). In test mode `later` waits at most 30 ms unless `raw` (the bomb fuse).
- **Saved state `S`:** `set` (sound, strict), `setup[game]` (last options), `plan` ({day, done[4]}), `forms["inf|t|p"]` ({ok, bad, box, due}), `tense[t]`, `gram[id]`, `voc["topic|es"]`, `best` (`rel:topic` score, `emp:topic:mode` seconds), `bots["tres-normal"]` ({w,l,d}), `log[date]` (answers per day → streak). `save()` after changes.
- **Recording:** `recForm(q, good)` (verb forms + spaced repetition `BOX`), `weakForms()`, `logAns()`, `streak()`.
- **Shared UI:** `screen(title, body, {back, cls})` draws header + main; `ansBox()` + `wireAns(onSubmit)` the answer input with accent keys (keep the input mounted: update other parts of the screen instead); `grade(val, a, alts)` → {r, good} (applies the strict-accent setting); `fb(g, a)` the feedback chip; `qLabel(q)` verb · person · tense; `progBar(i, n)`; `endModal(gameKey, options, {e, title, lines})` the end window, which also marks the plan activity done and offers the next one.
- **Help bar:** `H` state, `helpQ(q)` (verb prompt, gap-fill `{a,o}` or null), `drawHelp()`, `helpTap()`; `#help` sits inside `ansBox()`. `H.used === 'opts'` stops `recForm` raising the box. `repaso(q, done)` the Tarjetas review window; `bigQ(q)` the Bomba prompt. Engine side: `CORE.split(form, t)`, `CORE.chips(v,t,p,rnd)`, `CORE.choices(v,t,p,rnd)`, `CORE.english(v,t,p)` (English with a small irregular-verb list `EN_IRR`). `CORE.examples(v,t,p,rnd)` → 3 `{es, en, b:[before, form, after]}`: frames `FR` per tense (and per `cls`), English verb phrase `enV`/`enVP` (adverb after an auxiliary, contractions I'm/I'll/I've/I'd in `enClause`), `|` in a frame lead = where the subject goes ("mis padres ya habían…"), template clitics stay next to the verb.
- **Prompts:** `pool(o)` verbs for a filter, `makePrompt(o)` → `{v, t, p, a}` (avoids the last 14 repeats; `verbs:'weak'` draws 70% from `weakForms`).
- **Screens:** `home()`, `setup(game)` (fields from `FIELDS[game]` and `F`; text from `INTRO`), `launch(game, o)`, `progress()`, `settings()`.
- **Plan:** `dayPlan(n)`, `dayActs(n)` (the 4 activities with their options), `startAct(i)` (passes `plan: i` in the options so `endModal` marks it done).
- **Games:** `playTarjetas` (+ `buildDeck`, `mixDeck` the mixed play order (3 shuffled rounds) `seq` of [card, form]; `table()` draws the examples or the tense table, `view` remembers which), `playTres` (+ `LINES`; states pick/steal/wait/over), `CAST` = Aidan + `BOTNAMES` (each with `id`), `meC()` the picked one (`S.me`, default 'aidan', home `.who` picker), `me()` = {n:'Tú', e}; `pickBots` never picks `meC()`. `FACE` options include quiff, brows, shine, collar, stubble as opacity. `playBomba` (round/give/botAct/explode; `G.tok` stops old bot timers acting after a pass or explosion; `o.view` 'row'/'ring': Círculo puts `#pl` (`.seats`) and `#bpos` (wraps `#bomb`) in `.ring`, seats placed by CSS vars `--sx/--sy` = sin/cos of the seat angle (`seat(i)`), `moveBomb(i, from)` throws with the Web Animations API, skipped under reduced motion and in `?test` unless `&anim`), `playRellena` (+ `pickGram`), `playEmpareja`, `playHabla` (`hab:<topic>` best), `playQuees` (`qe:<topic>` best %; `#pc` the ventaja/desventaja follow-up), `playPasado` (Indefinido o imperfecto; `PASADO` from `content/pasado.js`; `S.pas`, `S.best.pasado`).
- **Voice:** `SR` (SpeechRecognition or null; null in test mode), `say(text)` reads aloud in es-ES (off with the sound or in test mode), `hush()` stops listening and speaking (called by `screen()`), `wireMic(inp, onDone, ok, label)` wires `#mic`, `bareEs`/`vocKey` strip the article for answers and vocab spotting.
- **Moving progress:** `exportCode()` / `importCode()`; format `VAMOS1.<base64url of deflate-raw JSON>` (`VAMOS0.` without compression).
- **Sound:** `snd(kind)` tiny WebAudio synth: ok, bad, tick, pop, win, boom. Off in test mode.
- **Test hook:** `window.APP` (S, home, setup, launch, progress, settings, makePrompt, exportCode, importCode).

## Testing
- `node Tools/check_content.mjs`: every verb/tense/person builds; 186 hand-checked forms (`FIX`); gap-fill items (one ___, options distinct, why present, 10+ per topic); vocab (no repeats per topic, emojis unique per topic); example sentences for every verb × tense × person (`--sample <verb>` prints some); plan references; bot accuracy within 4% over 2,000 tries; the answer checker.
- `python Tools/test_app.py <folder>`: serves the repo on port 8766, plays all seven games on desktop 1366x768 and phone 390x844 in test mode, checks plan day advance and the progress code round trip, fails on any page error, saves key screenshots. Playwright lives in a scratch venv (Edge, `channel='msedge'`).
- **Help bar / answer box modes:** `drawHelp()` hides `.ans`/`.acc` (class `off`) in Opciones mode and sets the input read-only unless ✍️; `H.on` = the game uses `helpQ`. Full screen: `fsToggle`, `fsDraw`, `.fs` CSS.
