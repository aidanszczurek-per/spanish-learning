# Content guide

All content is in `content/`. After any change run `node Tools/check_content.mjs`.

## A new verb (`content/verbs.js`)
- Regular: `{ inf: 'bailar', en: 'to dance' }`. Reflexive: end the infinitive in `se` (`'levantarse'`).
- Stem change: `sc: 'e>ie' | 'o>ue' | 'e>i' | 'u>ue'`. For -ir verbs the engine also does sintió / durmamos.
- Irregular yo: `yo: 'pongo'` (also gives the subjunctive: ponga). Strong preterite: `pretStem: 'pus'`. Future/conditional stem: `futStem: 'pondr'`. Participle: `pp: 'puesto'`.
- Fully irregular tense: `over: { pres: [6 forms], pret: [...], impf: [...], subj: [...] }`.
- Spelling changes (-car, -gar, -zar, -ger, -gir, -guir, -uir, leer/creer/caer) happen by themselves.
- Add a few hand-checked forms of any new irregular verb to `FIX` in `Tools/check_content.mjs`.
- **Example sentences (required):** `ex: [[es, en] x3]`, three complements, e.g. abrir `['la ventana', 'open the window']`. The English starts with the bare English verb (it gets conjugated: opened, has opened, was opening). No time words (the tense frames add them), no "tu/su", no amigos/padres/compañeros (used as subjects). `{o}` = gender ending (`cansad{o}`).
- Flags: `cls: 'st'` for states (ser, tener, saber: different present/imperfect frames), `cls: 'acc'` for accidents (perder, romper: "siempre", wishes in the negative), `neg: 1` negative wishes only, `enPret: 'find out'` English for pret/perfect tenses. Thing subjects for él/ellos (costar, doler): `ex3: {2: [3 templates], 5: [3 templates]}` with `~` for the verb in both languages (`['me ~ la cabeza', 'my head ~']`).
- Try it: `node Tools/check_content.mjs --sample <verb>` prints one set per tense.

## A new gap-fill (`content/grammar.js`)
`{ id: 'sd17', t: 'subj-deseos', s: 'Ojalá ___ mañana.', h: 'nevar', a: 'nieve', o: ['nieva', 'nevará', 'nevó'], w: 'Ojalá → subjunctive.' }`
- Exactly one `___`. `h` is the hint in brackets (verb, person if needed). `alts` lists other correct answers (never put a correct answer in `o`).
- `o`: 1 to 3 wrong options that are real learner mistakes. `w`: one short line in English.
- Ids are unique: topic letters + number. New topic: add it to `GRAMMAR_TOPICS` with 10+ items.

## A new vocab word or topic (`content/vocab.js`)
- `{ es: 'el atasco', en: 'traffic jam', e: '🚦' }` with the article. The emoji is the placeholder picture and must be unique within the topic. City words take `pc: '+'` or `'-'`.
- New topic: add `{ id, name, e }` to `VOCAB_TOPICS` and a list (12+ words) to `VOCAB`.

- Picture for ¿Qué es?: save it as `img/<topic>/<file>` and add `img: '<file>'` to the word (prompts in `notes/image-prompts.md`).

## A new Habla card (`content/speak.js`)
`{ q: question, s: structure to use, k: [key groups], ex: [2 example answers] }` under the vocab topic id (5+ per topic). A key group is `'a|b|c'`: one item must appear, matched at the start of a word with accents and case ignored (`'simpatic'` matches simpático/simpática; end an item with a space for a whole word: `'es '`). For patterns use `['label', REGEX]` (`PERF_RX`, `PLUS_RX` are ready). The checker fails if an example answer misses one of its own groups.

## A new Indefinido o imperfecto sentence (`content/pasado.js`)
Append a row at the END: `[sentence with one ___, 'infinitive (person)', indefinido form, imperfecto form, 'ind' or 'imp', English, why]`. Pronouns before the verb (me, se) stay outside the gap. Only add it if one form is clearly the most natural; if a native could say either, change the sentence until one wins.

## A new plan day (`content/plan.js`)
`{ title, t: [tenses], g: grammar topic id or 'mix', v: vocab topic id, game: 'tres' | 'bomba', irr: true (optional, irregular verbs only) }`.

## Style
Spain Spanish (vosotros, "hoy he comido", piso, móvil). B1 level. Basque/Donostia flavour is welcome (pintxos, la Concha, txakoli, sidrería).
