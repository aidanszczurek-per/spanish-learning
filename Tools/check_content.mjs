// Checks every content file and the conjugation engine.  Run:  node Tools/check_content.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const CORE = require(path.join(ROOT, 'js/core.js'));
const ctx = {};
vm.createContext(ctx);
for (const f of ['verbs', 'grammar', 'vocab', 'speak', 'pasado', 'natural', 'plan'])
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'content', f + '.js'), 'utf8').replace(/^var /gm, 'globalThis.'), ctx);
const { VERBS, GRAMMAR, GRAMMAR_TOPICS, VOCAB, VOCAB_TOPICS, PLAN, SPEAK, PASADO, NATURAL } = ctx;

const errs = [];
const bad = m => errs.push(m);
const V = Object.fromEntries(VERBS.map(v => [v.inf, v]));

// ---- verbs ----
const seen = new Set();
for (const v of VERBS) {
  if (seen.has(v.inf)) bad('duplicate verb ' + v.inf);
  seen.add(v.inf);
  if (!v.en) bad('verb without English: ' + v.inf);
  for (const t of CORE.TENSES) for (let p = 0; p < 6; p++) {
    const f = CORE.conj(v, t, p);
    if (!f || /undefined|NaN/.test(f)) bad(`bad form ${v.inf} ${t} ${p}: ${f}`);
  }
}
// Hand-checked forms. Format: 'verb tense person form'  (person 0-5)
const FIX = `
hablar pres 4 habláis|hablar pret 0 hablé|hablar pret 2 habló|hablar impf 3 hablábamos|hablar subj 4 habléis|hablar fut 5 hablarán
comer pret 5 comieron|vivir pres 4 vivís|vivir subj 3 vivamos|comer cond 3 comeríamos
buscar pret 0 busqué|buscar subj 2 busque|llegar pret 0 llegué|llegar subj 3 lleguemos|organizar pret 0 organicé|organizar subj 5 organicen
pagar subj 0 pague|empezar pres 0 empiezo|empezar pret 0 empecé|empezar subj 3 empecemos|empezar subj 1 empieces
almorzar pres 2 almuerza|almorzar subj 0 almuerce|jugar pres 5 juegan|jugar pret 0 jugué|jugar subj 0 juegue|jugar subj 3 juguemos
pensar pres 3 pensamos|pensar subj 1 pienses|pensar subj 4 penséis|encontrar subj 0 encuentre|recordar pres 0 recuerdo
volver perf 0 he vuelto|volver subj 3 volvamos|entender pres 5 entienden|poder pres 1 puedes|poder pret 0 pude|poder pret 2 pudo|poder fut 0 podré
querer pret 0 quise|querer fut 2 querrá|querer subj 4 queráis
sentir pret 2 sintió|sentir subj 3 sintamos|sentir pres 0 siento|preferir pret 5 prefirieron|dormir pret 2 durmió|dormir subj 3 durmamos|dormir pres 0 duermo
morir perf 2 ha muerto|morir pret 5 murieron|pedir pres 0 pido|pedir pret 2 pidió|pedir subj 4 pidáis|pedir pres 3 pedimos
seguir pres 0 sigo|seguir pres 1 sigues|seguir subj 0 siga|seguir subj 3 sigamos|seguir pret 2 siguió
elegir pres 0 elijo|elegir pres 1 eliges|elegir subj 0 elija|elegir subj 3 elijamos|elegir pret 2 eligió
construir pres 0 construyo|construir pres 3 construimos|construir pret 2 construyó|construir pret 1 construiste|construir subj 3 construyamos
leer pret 2 leyó|leer pret 1 leíste|leer pret 5 leyeron|leer perf 0 he leído|creer pret 3 creímos|caer pret 2 cayó|caer pres 0 caigo|caer subj 0 caiga
ser pres 4 sois|ser pret 2 fue|ser impf 3 éramos|ser subj 3 seamos|ser fut 0 seré|ser perf 0 he sido
estar pres 0 estoy|estar pret 0 estuve|estar pret 5 estuvieron|estar subj 2 esté|estar impf 0 estaba
ir pres 3 vamos|ir impf 3 íbamos|ir subj 0 vaya|ir fut 1 irás|ir perf 2 ha ido|ir cond 0 iría
dar pret 2 dio|dar subj 0 dé|dar pres 4 dais|ver pres 4 veis|ver impf 0 veía|ver subj 0 vea|ver perf 0 he visto|ver pret 2 vio
saber pres 0 sé|saber pres 1 sabes|saber pret 0 supe|saber subj 0 sepa|saber fut 0 sabré|saber cond 2 sabría
oír pres 1 oyes|oír pres 3 oímos|oír pret 2 oyó|oír subj 0 oiga|oír subj 3 oigamos|oír fut 0 oiré|oír perf 0 he oído|oír impf 0 oía
tener pres 0 tengo|tener pres 1 tienes|tener pres 3 tenemos|tener pret 0 tuve|tener fut 0 tendré|tener subj 3 tengamos|tener subj 0 tenga
venir pres 0 vengo|venir pres 1 vienes|venir pres 4 venís|venir pret 2 vino|venir fut 2 vendrá|venir subj 5 vengan|venir cond 0 vendría
decir pres 1 dices|decir pres 3 decimos|decir pret 0 dije|decir pret 5 dijeron|decir fut 0 diré|decir subj 3 digamos|decir perf 0 he dicho
hacer pres 0 hago|hacer pret 0 hice|hacer pret 2 hizo|hacer pret 3 hicimos|hacer fut 0 haré|hacer subj 0 haga|hacer plus 0 había hecho|hacer cond 1 harías
poner pres 0 pongo|poner pret 5 pusieron|poner perf 3 hemos puesto|poner fut 0 pondré|poner subj 1 pongas
salir pres 0 salgo|salir pret 0 salí|salir fut 0 saldré|salir subj 0 salga|traer pres 0 traigo|traer pret 5 trajeron|traer perf 0 he traído
conocer pres 0 conozco|conocer subj 3 conozcamos|conducir pret 0 conduje|conducir pret 5 condujeron|conducir pres 0 conduzco|traducir subj 0 traduzca
escribir perf 0 he escrito|abrir plus 5 habían abierto|romper perf 0 he roto|descubrir perf 0 he descubierto|devolver perf 0 he devuelto
ducharse pres 0 me ducho|ducharse perf 2 se ha duchado|despertarse pres 0 me despierto|despertarse pret 0 me desperté|acostarse pres 5 se acuestan
divertirse pret 2 se divirtió|divertirse subj 3 nos divirtamos|vestirse pres 0 me visto|vestirse pret 5 se vistieron|mudarse pret 0 me mudé
repetir pres 0 repito|servir pret 2 sirvió|doler pres 2 duele|perder pres 0 pierdo|costar pres 2 cuesta|probar subj 1 pruebes|recomendar pres 0 recomiendo
`.trim().split(/\n|\|/).filter(Boolean);
let fixN = 0;
for (const line of FIX) {
  const [inf, t, p, ...rest] = line.trim().split(' ');
  const want = rest.join(' ');
  if (!V[inf]) { bad('fixture verb missing: ' + inf); continue; }
  const got = CORE.conj(V[inf], t, +p);
  fixN++;
  if (got !== want) bad(`conj ${inf} ${t} ${p}: got "${got}", want "${want}"`);
}

// ---- example sentences (Tarjetas): every verb x tense x person, every complement rotation ----
let exN = 0;
const exText = s => typeof s === 'string' && s.trim() && !/undefined|NaN|null|[~{}|]|\s{2}|\s[.,?]/.test(s);
for (const v of VERBS) {
  if (!Array.isArray(v.ex) || v.ex.length !== 3) { bad(`verb ${v.inf}: needs ex with 3 complements`); continue; }
  v.ex.forEach(e => { if (!Array.isArray(e) || !e[0] || !e[1] || /\s$|^\s/.test(e[0] + e[1])) bad(`verb ${v.inf}: bad ex item ${JSON.stringify(e)}`); });
  if (v.cls && !['st', 'acc'].includes(v.cls)) bad(`verb ${v.inf}: cls must be 'st' or 'acc'`);
  if (v.ex3) for (const p of Object.keys(v.ex3)) {
    if (!['2', '5'].includes(p) || v.ex3[p].length !== 3) bad(`verb ${v.inf}: ex3 needs keys 2 and 5 with 3 templates each`);
    v.ex3[p].forEach(e => { if (!e[0].includes('~') || !e[1].includes('~')) bad(`verb ${v.inf}: ex3 template without ~: ${e}`); });
  }
  for (const t of CORE.TENSES) for (let p = 0; p < 6; p++) for (let off = 0; off < 3; off++) {
    const r = (off + 0.5) / 3, list = CORE.examples(v, t, p, () => r), form = CORE.conj(v, t, p);
    if (list.length !== 3 || new Set(list.map(e => e.es)).size !== 3) bad(`examples ${v.inf} ${t} ${p}: not 3 different sentences`);
    for (const e of list) {
      exN++;
      if (e.b[1].toLowerCase() !== form.toLowerCase()) bad(`examples ${v.inf} ${t} ${p}: form "${e.b[1]}" is not "${form}"`);
      if (!exText(e.es) || !exText(e.en) || !/^[¿¡]?[A-ZÁÉÍÓÚÑ]/.test(e.es) || !/^[A-Z]/.test(e.en) || !/[.?!]$/.test(e.es) || !/[.?!]$/.test(e.en))
        bad(`examples ${v.inf} ${t} ${p}: "${e.es}" / "${e.en}"`);
    }
  }
}
const sampleAt = process.argv.indexOf('--sample');
if (sampleAt > 0) { // node Tools/check_content.mjs --sample abrir tener : 1 sentence set per tense, random person
  for (const inf of process.argv.slice(sampleAt + 1)) for (const t of CORE.TENSES) {
    const p = Math.floor(Math.random() * 6);
    console.log(`${inf} · ${CORE.T_SHORT[t]} · ${CORE.PERS[p]}`);
    CORE.examples(V[inf], t, p).forEach(e => console.log(`   ${e.es}  |  ${e.en}`));
  }
}

// ---- grammar ----
const gTopics = new Set(GRAMMAR_TOPICS.map(t => t.id));
const gIds = new Set();
for (const g of GRAMMAR) {
  if (gIds.has(g.id)) bad('duplicate grammar id ' + g.id);
  gIds.add(g.id);
  if (!gTopics.has(g.t)) bad(`${g.id}: unknown topic ${g.t}`);
  if ((g.s.match(/___/g) || []).length !== 1) bad(`${g.id}: needs exactly one ___`);
  if (!g.a || !g.w) bad(`${g.id}: missing answer or why`);
  if (!Array.isArray(g.o) || !g.o.length) bad(`${g.id}: no options`);
  const all = [g.a, ...(g.o || [])].map(CORE.norm);
  if (new Set(all).size !== all.length) bad(`${g.id}: options repeat the answer or each other`);
  for (const alt of g.alts || []) if ((g.o || []).map(CORE.norm).includes(CORE.norm(alt))) bad(`${g.id}: alt ${alt} is also a wrong option`);
}
for (const t of gTopics) if (GRAMMAR.filter(g => g.t === t).length < 10) bad('grammar topic has under 10 items: ' + t);

// ---- natural (¿Cómo lo diría un nativo?) ----
{
  const seen = new Set();
  for (const n of NATURAL) {
    if (seen.has(n.en)) bad(`${n.id}: repeated sentence`);
    seen.add(n.en);
    const bl = n.p.filter(Array.isArray);
    if (bl.length < 2) bad(`${n.id}: needs 2+ blanks`);
    if (n.p.some(x => !Array.isArray(x) && typeof x !== 'string')) bad(`${n.id}: a part is neither text nor a blank`);
    for (const x of bl) {
      if (x.length !== 5 || x.some(y => typeof y !== 'string' || !y.trim())) bad(`${n.id}: blank needs 5 non-empty strings: ${x[0]}`);
      if (new Set(x.slice(0, 3)).size !== 3) bad(`${n.id}: options not distinct: ${x[0]}`);
      if (!n.en.includes(x[3])) bad(`${n.id}: "${x[3]}" is not in the English`);
    }
    const es = n.p.map(x => Array.isArray(x) ? x[0] : x).join(' ');
    if (/\s{2}/.test(es) || !/[.?!]$/.test(es.trim())) bad(`${n.id}: Spanish looks malformed: ${es}`);
  }
  if (NATURAL.length < 20) bad('NATURAL has under 20 sentences');
}

// ---- pasado (Indefinido o imperfecto) ----
{
  const seenS = new Set();
  let nInd = 0;
  for (const p of PASADO) {
    if (seenS.has(p.s)) bad(`${p.id}: repeated sentence`);
    seenS.add(p.s);
    if ((p.s.match(/___/g) || []).length !== 1) bad(`${p.id}: needs exactly one ___`);
    if (!p.h || !p.ind || !p.imp || !p.en || !p.w) bad(`${p.id}: missing a field`);
    if (p.ind === p.imp) bad(`${p.id}: both forms identical`);
    if (p.a !== 'ind' && p.a !== 'imp') bad(`${p.id}: a must be ind or imp`);
    if (p.a === 'ind') nInd++;
    if (!/[íaá]\b|ba\w*$|ía\w*$|[aeiou]n$/.test(p.imp) && !/^(era|eran|íbamos|iba|veía|veían|éramos)/.test(p.imp)) bad(`${p.id}: imp form looks odd: ${p.imp}`);
    // when the infinitive is a verb in VERBS, both forms must be real forms of it (any person)
    const inf = p.h.split(' ')[0];
    const v = V[inf];
    if (v) {
      const forms = t => new Set([0, 1, 2, 3, 4, 5].map(i => CORE.conj(v, t, i)));
      if (!forms('pret').has(p.ind)) bad(`${p.id}: ${p.ind} is not a pretérito form of ${inf}`);
      if (!forms('impf').has(p.imp)) bad(`${p.id}: ${p.imp} is not an imperfecto form of ${inf}`);
    }
  }
  if (PASADO.length < 90) bad('PASADO has under 90 sentences');
  if (nInd < PASADO.length * 0.4 || nInd > PASADO.length * 0.6) bad(`PASADO is unbalanced: ${nInd} indefinido of ${PASADO.length}`);
}

// ---- vocab ----
const vTopics = new Set(VOCAB_TOPICS.map(t => t.id));
for (const t of vTopics) {
  const L = VOCAB[t];
  if (!L) { bad('vocab topic without words: ' + t); continue; }
  if (L.length < 12) bad(`vocab ${t}: under 12 words`);
  for (const k of ['es', 'en', 'e']) {
    const vals = L.map(w => w[k]);
    if (vals.some(x => !x)) bad(`vocab ${t}: a word is missing "${k}"`);
    const dup = vals.filter((x, i) => vals.indexOf(x) !== i);
    if (dup.length) bad(`vocab ${t}: repeated ${k}: ${dup.join(', ')}`);
  }
}
for (const t of Object.keys(VOCAB)) if (!vTopics.has(t)) bad('VOCAB has a topic not in VOCAB_TOPICS: ' + t);

// ---- Habla cards: 5+ per vocab topic, each example answer passes its own key groups ----
let speakN = 0;
for (const t of vTopics) {
  const L = SPEAK[t] || [];
  if (L.length < 5) bad(`speak ${t}: under 5 cards`);
  for (const c of L) {
    speakN++;
    if (!c.q || !c.s || !c.k || !c.k.length || !c.ex || c.ex.length < 2) { bad(`speak ${t}: card missing q/s/k/ex: ${c.q}`); continue; }
    for (const e of c.ex) { const r = CORE.speakCheck(e, c.k); if (r.includes(false)) bad(`speak ${t}: example misses key ${r.indexOf(false) + 1}: ${e}`); }
  }
}
for (const t of Object.keys(SPEAK)) if (!vTopics.has(t)) bad('SPEAK has a topic not in VOCAB_TOPICS: ' + t);
for (const t of vTopics) for (const w of VOCAB[t] || []) if (w.img && !fs.existsSync(path.join(ROOT, 'img', t, w.img))) bad(`vocab ${t}: picture not found img/${t}/${w.img}`);

// ---- plan ----
PLAN.forEach((d, i) => {
  const n = 'plan day ' + (i + 1);
  if (!d.title) bad(n + ': no title');
  if (!d.t || !d.t.length || d.t.some(t => !CORE.TENSES.includes(t))) bad(n + ': bad tenses');
  if (d.g !== 'mix' && !gTopics.has(d.g)) bad(n + ': unknown grammar topic ' + d.g);
  if (!vTopics.has(d.v)) bad(n + ': unknown vocab topic ' + d.v);
  if (!['tres', 'bomba'].includes(d.game)) bad(n + ': game must be tres or bomba');
});

// ---- bots: accuracy close to the target ----
let seed = 7;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const botLine = [];
for (const [lvl, B] of Object.entries(CORE.BOTS)) {
  let ok = 0, N = 2000;
  for (let i = 0; i < N; i++) {
    const v = VERBS[Math.floor(rnd() * VERBS.length)], t = CORE.TENSES[Math.floor(rnd() * 8)], p = Math.floor(rnd() * 6);
    const r = CORE.botTry(lvl, v, t, p, rnd);
    if (r.ok) ok++;
    else if (CORE.check(r.said, CORE.conj(v, t, p)) === 'ok') bad(`bot ${lvl} "wrong" answer is right: ${r.said}`);
  }
  const acc = ok / N;
  botLine.push(`${B.name} ${(acc * 100).toFixed(0)}%`);
  if (Math.abs(acc - B.acc) > 0.04) bad(`bot ${lvl} accuracy ${acc.toFixed(2)}, want ${B.acc}`);
}

// ---- answer checker ----
const chk = [['Hablé', 'hablé', 'ok'], ['hable', 'hablé', 'accent'], ['yo hablé', 'hablé', 'ok'], ['había hecho', 'había hecho', 'ok'],
  ['habia hecho', 'había hecho', 'accent'], ['hablo', 'hablé', 'bad'], ['  me   ducho ', 'me ducho', 'ok'], ['ano', 'año', 'accent']];
for (const [i, a, w] of chk) if (CORE.check(i, a) !== w) bad(`check("${i}","${a}") should be ${w}`);

if (errs.length) {
  console.log(`FAILED: ${errs.length} problem(s)`);
  errs.slice(0, 40).forEach(e => console.log(' - ' + e));
  process.exit(1);
}
const words = Object.values(VOCAB).reduce((n, l) => n + l.length, 0);
console.log(`OK: ${VERBS.length} verbs (${fixN} hand-checked forms, ${exN} example sentences), ${GRAMMAR.length} gap-fills in ${gTopics.size} topics, ${words} words in ${vTopics.size} topics, ${speakN} Habla cards, ${PLAN.length} plan days. Bots: ${botLine.join(', ')}.`);
