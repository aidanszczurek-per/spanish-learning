/* ¡Vamos! core: conjugation engine, answer checking, bot answers.
   Shared by the app (window.CORE) and the Node checks (module.exports).
   Verb data lives in content/verbs.js; see notes/code-map.md "Conjugation engine". */
(function (root) {
  'use strict';

  const PERS = ['yo', 'tú', 'él / ella', 'nosotros', 'vosotros', 'ellos / ellas'];
  const TENSES = ['pres', 'pret', 'impf', 'fut', 'cond', 'perf', 'plus', 'subj'];
  const T_NAME = {
    pres: 'Presente', pret: 'Pretérito indefinido', impf: 'Pretérito imperfecto',
    fut: 'Futuro', cond: 'Condicional', perf: 'Pretérito perfecto',
    plus: 'Pluscuamperfecto', subj: 'Presente de subjuntivo'
  };
  const T_SHORT = {
    pres: 'presente', pret: 'indefinido', impf: 'imperfecto', fut: 'futuro',
    cond: 'condicional', perf: 'perfecto', plus: 'pluscuamp.', subj: 'subjuntivo'
  };
  const T_EN = {
    pres: 'present (I speak)', pret: 'simple past (I spoke)', impf: 'imperfect (I used to speak)',
    fut: 'future (I will speak)', cond: 'conditional (I would speak)', perf: 'present perfect (I have spoken)',
    plus: 'pluperfect (I had spoken)', subj: 'present subjunctive (that I speak)'
  };
  const REFL = ['me', 'te', 'se', 'nos', 'os', 'se'];
  const HABER_PRES = ['he', 'has', 'ha', 'hemos', 'habéis', 'han'];
  const HABER_IMPF = ['había', 'habías', 'había', 'habíamos', 'habíais', 'habían'];
  const END = {
    pres: { ar: ['o', 'as', 'a', 'amos', 'áis', 'an'], er: ['o', 'es', 'e', 'emos', 'éis', 'en'], ir: ['o', 'es', 'e', 'imos', 'ís', 'en'] },
    pret: { ar: ['é', 'aste', 'ó', 'amos', 'asteis', 'aron'], er: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'], ir: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'] },
    impf: { ar: ['aba', 'abas', 'aba', 'ábamos', 'abais', 'aban'], er: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'], ir: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'] },
    subj: { ar: ['e', 'es', 'e', 'emos', 'éis', 'en'], er: ['a', 'as', 'a', 'amos', 'áis', 'an'], ir: ['a', 'as', 'a', 'amos', 'áis', 'an'] }
  };
  const FUT = ['é', 'ás', 'á', 'emos', 'éis', 'án'];
  const COND = ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'];
  const STRONG = ['e', 'iste', 'o', 'imos', 'isteis', 'ieron'];

  function info(v) {
    const refl = /se$/.test(v.inf);
    const base = refl ? v.inf.slice(0, -2) : v.inf;
    let cls = base.slice(-2);
    if (cls === 'ír') cls = 'ir';
    return { refl, base, cls, stem: base.slice(0, -2) };
  }
  function lastSwap(s, from, to) {
    const i = s.lastIndexOf(from);
    return i < 0 ? s : s.slice(0, i) + to + s.slice(i + from.length);
  }
  function stemChange(stem, sc) {
    if (!sc) return stem;
    const [a, b] = sc.split('>');
    return lastSwap(stem, a, b);
  }
  // -ir stem-changers: e>i / o>u in preterite 3rd persons and subjunctive nosotros/vosotros
  function irRaise(stem, sc) {
    if (!sc) return stem;
    if (sc[0] === 'e') return lastSwap(stem, 'e', 'i');
    if (sc[0] === 'o') return lastSwap(stem, 'o', 'u');
    return stem;
  }
  // spelling changes that keep the sound: busqué, llegue, empiece, elijo, sigo
  function ortho(stem, ending, I) {
    const e = ending[0];
    if (I.cls === 'ar' && (e === 'e' || e === 'é')) {
      if (/c$/.test(stem)) return stem.slice(0, -1) + 'qu';
      if (/g$/.test(stem)) return stem + 'u';
      if (/z$/.test(stem)) return stem.slice(0, -1) + 'c';
    }
    if (I.cls !== 'ar' && (e === 'a' || e === 'o')) {
      if (/guir$/.test(I.base) && /gu$/.test(stem)) return stem.slice(0, -1);
      if (/g(e|i)r$/.test(I.base) && /g$/.test(stem)) return stem.slice(0, -1) + 'j';
    }
    return stem;
  }
  const isUir = I => /uir$/.test(I.base) && !/guir$/.test(I.base);

  function presBare(v, p) {
    if (v.over && v.over.pres) return v.over.pres[p];
    if (p === 0 && v.yo) return v.yo;
    const I = info(v);
    let stem = I.stem;
    if ([0, 1, 2, 5].includes(p)) {
      stem = stemChange(stem, v.sc);
      if (isUir(I)) stem += 'y';
    }
    const end = END.pres[I.cls][p];
    return ortho(stem, end, I) + end;
  }
  function pretBare(v, p) {
    if (v.over && v.over.pret) return v.over.pret[p];
    const I = info(v);
    if (v.pretStem) {
      const s = v.pretStem;
      if (p === 2 && /c$/.test(s)) return s.slice(0, -1) + 'zo'; // hizo
      if (p === 5 && /j$/.test(s)) return s + 'eron';             // dijeron, trajeron
      return s + STRONG[p];
    }
    let stem = I.stem;
    if (I.cls === 'ir' && v.sc && (p === 2 || p === 5)) stem = irRaise(stem, v.sc);
    if (I.cls !== 'ar' && /[aeo]$/.test(stem)) return stem + ['í', 'íste', 'yó', 'ímos', 'ísteis', 'yeron'][p]; // leí, leyó
    if (isUir(I)) return stem + ['í', 'iste', 'yó', 'imos', 'isteis', 'yeron'][p];                         // construyó
    const end = END.pret[I.cls][p];
    return ortho(stem, end, I) + end;
  }
  function impfBare(v, p) {
    if (v.over && v.over.impf) return v.over.impf[p];
    const I = info(v);
    return I.stem + END.impf[I.cls][p];
  }
  function subjBare(v, p) {
    if (v.over && v.over.subj) return v.over.subj[p];
    const I = info(v);
    let stem;
    if ((p === 3 || p === 4) && v.sc && !v.yo) {
      stem = I.stem;
      if (I.cls === 'ir') stem = irRaise(stem, v.sc);
    } else {
      stem = presBare(v, 0).replace(/o$/, '');
    }
    const end = END.subj[I.cls][p];
    return ortho(stem, end, I) + end;
  }
  function participle(v) {
    if (v.pp) return v.pp;
    const I = info(v);
    if (I.cls === 'ar') return I.stem + 'ado';
    return I.stem + (/[aeo]$/.test(I.stem) ? 'ído' : 'ido');
  }

  function conj(v, t, p) {
    const I = info(v);
    let f;
    switch (t) {
      case 'pres': f = presBare(v, p); break;
      case 'pret': f = pretBare(v, p); break;
      case 'impf': f = impfBare(v, p); break;
      case 'fut': f = (v.futStem || I.base) + FUT[p]; break;
      case 'cond': f = (v.futStem || I.base) + COND[p]; break;
      case 'subj': f = subjBare(v, p); break;
      case 'perf': f = HABER_PRES[p] + ' ' + participle(v); break;
      case 'plus': f = HABER_IMPF[p] + ' ' + participle(v); break;
      default: throw new Error('unknown tense ' + t);
    }
    return I.refl ? REFL[p] + ' ' + f : f;
  }
  function table(v, t) { return [0, 1, 2, 3, 4, 5].map(p => conj(v, t, p)); }
  function isIrregular(v) { return !!(v.sc || v.yo || v.pretStem || v.futStem || v.pp || v.over); }

  // ---- answer checking ----
  const PRON = /^(yo|t[uú]|[eé]l|ella|usted|nosotros|nosotras|vosotros|vosotras|ellos|ellas|ustedes)\s+/;
  function norm(s) {
    return String(s || '').toLowerCase().replace(/[¿?¡!.,;:"“”]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function plain(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  // returns 'ok' | 'accent' (right letters, accent or ñ missing) | 'bad'
  function check(input, answer, alts) {
    let a = norm(input);
    const all = [answer].concat(alts || []).map(norm);
    if (!all.some(x => PRON.test(x))) a = a.replace(PRON, '');
    if (all.includes(a)) return 'ok';
    if (all.map(plain).includes(plain(a))) return 'accent';
    return 'bad';
  }

  // ---- bots ----
  const BOTS = {
    easy: { name: 'Fácil', acc: 0.5, smart: 0.25, think: [2600, 5200] },
    normal: { name: 'Normal', acc: 0.75, smart: 0.65, think: [1800, 3600] },
    hard: { name: 'Difícil', acc: 0.9, smart: 0.95, think: [1100, 2300] }
  };
  // a believable wrong form: wrong person, wrong tense, a "regularised" irregular, or a missing accent
  function wrongAnswer(v, t, p, rnd) {
    rnd = rnd || Math.random;
    const right = conj(v, t, p);
    const c = [];
    if (isIrregular(v)) { try { c.push(conj({ inf: v.inf }, t, p)); } catch (e) { } }
    c.push(conj(v, t, (p + 1 + Math.floor(rnd() * 5)) % 6));
    const near = { pres: ['subj', 'pret'], pret: ['impf', 'perf'], impf: ['pret', 'cond'], fut: ['cond', 'pres'], cond: ['fut', 'impf'], perf: ['pret', 'plus'], plus: ['perf', 'pret'], subj: ['pres', 'fut'] }[t];
    c.push(conj(v, near[Math.floor(rnd() * 2)], p));
    if (plain(right) !== right) c.push(plain(right));
    const ok = c.filter(x => x && norm(x) !== norm(right));
    return ok.length ? ok[Math.floor(rnd() * ok.length)] : right.split('').reverse().join('');
  }
  function botTry(level, v, t, p, rnd) {
    rnd = rnd || Math.random;
    const right = conj(v, t, p);
    if (rnd() < BOTS[level].acc) return { ok: true, said: right };
    return { ok: false, said: wrongAnswer(v, t, p, rnd), right };
  }

  // ---- help: stem + ending chips, multiple choice ----
  const ENDS = [...new Set([].concat(
    ...Object.values(END).map(o => [].concat(o.ar, o.er, o.ir)), STRONG, FUT, COND,
    ['eron', 'yó', 'yeron', 'íste', 'ímos', 'ísteis', 'ais', 'is', 'mos']))].sort((a, b) => b.length - a.length);
  // split a form into the part to learn as a "stem" and its ending
  // simple tenses: muer|en, mur|ieron, tendr|é. Compound: "han " | "muerto"
  function split(form, t) {
    let pre = '', w = form;
    const m = w.match(/^(me|te|se|nos|os) /);
    if (m) { pre = m[0]; w = w.slice(pre.length); }
    if (t === 'perf' || t === 'plus') { const i = w.indexOf(' '); return { stem: pre + w.slice(0, i + 1), end: w.slice(i + 1), ok: true }; }
    let e = ENDS.find(x => w.endsWith(x) && w.length - x.length >= 2), ok = !!e;
    if (!e) e = w.length > 2 ? w.slice(-1) : '';
    return { stem: pre + w.slice(0, w.length - e.length), end: e, ok };
  }
  function uniq(list, not) { const out = []; list.forEach(x => { if (x && x !== not && !out.includes(x)) out.push(x); }); return out; }
  function shuf(a, rnd) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const NEAR = { pres: ['subj', 'pret'], pret: ['impf', 'pres'], impf: ['pret', 'cond'], fut: ['cond', 'pres'], cond: ['fut', 'impf'], perf: ['plus', 'pret'], plus: ['perf', 'impf'], subj: ['pres', 'fut'] };
  // returns { stems:[4 max], ends:[4 max], right:{stem,end} } with the right ones mixed in
  function chips(v, t, p, rnd) {
    rnd = rnd || Math.random;
    const right = split(conj(v, t, p), t), I = info(v);
    const others = [];
    [0, 1, 2, 3, 4, 5].forEach(q => { if (q !== p) others.push([v, t, q]); });
    NEAR[t].forEach(n => others.push([v, n, p]));
    if (isIrregular(v)) others.unshift([{ inf: v.inf }, t, p]);
    const sp = others.map(([vv, tt, pp]) => { try { return split(conj(vv, tt, pp), t === 'perf' || t === 'plus' ? t : tt); } catch (e) { return null; } }).filter(s => s && s.ok);
    // compound tenses: the right auxiliary matters for the "stem", the participle for the "ending"
    let stems = uniq(sp.map(s => s.stem), right.stem);
    if (stems.length < 2 && t !== 'perf' && t !== 'plus') {
      const s = right.stem; // regular verbs: invent believable stem-change slips
      stems = uniq(stems.concat([lastSwap(s, 'e', 'ie'), lastSwap(s, 'o', 'ue'), lastSwap(s, 'e', 'i'), lastSwap(s, 'a', 'e')]), s);
    }
    let ends = uniq(sp.map(s => s.end), right.end);
    if (t !== 'perf' && t !== 'plus') {
      const other = { ar: ['er', 'ir'], er: ['ar', 'ir'], ir: ['ar', 'er'] }[I.cls] || [];
      if (END[t]) other.forEach(c => ends.push(END[t][c][p]));
      ends = uniq(ends, right.end);
    } else {
      const pp = participle(v), reg = participle({ inf: v.inf });
      ends = uniq([reg, pp.replace(/o$/, 'a'), pp.replace(/o$/, 'os')].concat(ends), right.end);
    }
    return {
      right,
      stems: shuf([right.stem].concat(shuf(stems, rnd).slice(0, 3)), rnd),
      ends: shuf([right.end].concat(shuf(ends, rnd).slice(0, 3)), rnd)
    };
  }
  // 4 whole forms for multiple choice: the right one plus believable mistakes
  function choices(v, t, p, rnd) {
    rnd = rnd || Math.random;
    const right = conj(v, t, p), out = [right];
    for (let g = 0; g < 40 && out.length < 4; g++) {
      const w = g < 25 ? wrongAnswer(v, t, p, rnd) : conj(v, t, (p + 1 + g) % 6);
      if (!out.some(x => norm(x) === norm(w))) out.push(w);
    }
    return shuf(out, rnd);
  }

  // ---- English meaning of a form: "yo morí" -> "I died" ----
  const EN_IRR = {
    speak: ['spoke', 'spoken'], buy: ['bought', 'bought'], take: ['took', 'taken'], forget: ['forgot', 'forgotten'], win: ['won', 'won'],
    spend: ['spent', 'spent'], meet: ['met', 'met'], have: ['had', 'had'], find: ['found', 'found'], tell: ['told', 'told'], cost: ['cost', 'cost'],
    eat: ['ate', 'eaten'], drink: ['drank', 'drunk'], understand: ['understood', 'understood'], sell: ['sold', 'sold'], run: ['ran', 'run'],
    read: ['read', 'read'], break: ['broke', 'broken'], come: ['came', 'come'], give: ['gave', 'given'], lose: ['lost', 'lost'], hurt: ['hurt', 'hurt'],
    write: ['wrote', 'written'], go: ['went', 'gone'], feel: ['felt', 'felt'], sleep: ['slept', 'slept'], choose: ['chose', 'chosen'], build: ['built', 'built'],
    be: ['was', 'been'], see: ['saw', 'seen'], know: ['knew', 'known'], hear: ['heard', 'heard'], say: ['said', 'said'], do: ['did', 'done'],
    make: ['made', 'made'], put: ['put', 'put'], leave: ['left', 'left'], bring: ['brought', 'brought'], fall: ['fell', 'fallen'], think: ['thought', 'thought'],
    wake: ['woke', 'woken'], sing: ['sang', 'sung'], swim: ['swam', 'swum'], get: ['got', 'got'], begin: ['began', 'begun'], learn: ['learnt', 'learnt'],
    pay: ['paid', 'paid'], drive: ['drove', 'driven'], seem: ['seemed', 'seemed'], travel: ['travelled', 'travelled'], plan: ['planned', 'planned'], stop: ['stopped', 'stopped']
  };
  const EN_SUBJ = ['I', 'you', 'he / she', 'we', 'you (all)', 'they'];
  function enParts(v) {
    const g = String(v.en || '').split(/,\s*/).map(s => s.replace(/\s*\([^)]*\)/g, '').trim()).find(s => /^to /.test(s));
    const words = (g || 'to do').slice(3).split(' ');
    return { base: words[0], tail: words.slice(1).join(' ') };
  }
  function enPast(b) { if (EN_IRR[b]) return EN_IRR[b][0]; if (/e$/.test(b)) return b + 'd'; if (/[^aeiou]y$/.test(b)) return b.slice(0, -1) + 'ied'; return b + 'ed'; }
  function enPP(b) { return EN_IRR[b] ? EN_IRR[b][1] : enPast(b); }
  function en3(b) { if (b === 'have') return 'has'; if (b === 'be') return 'is'; if (/(s|sh|ch|x|o)$/.test(b)) return b + 'es'; if (/[^aeiou]y$/.test(b)) return b.slice(0, -1) + 'ies'; return b + 's'; }
  function english(v, t, p) {
    const { base: b, tail } = enParts(v), s = EN_SUBJ[p], he = p === 2;
    let vp;
    switch (t) {
      case 'pres': vp = b === 'be' ? ['am', 'are', 'is', 'are', 'are', 'are'][p] : he ? en3(b) : b; break;
      case 'pret': vp = b === 'be' ? (p === 0 || he ? 'was' : 'were') : enPast(b); break;
      case 'impf': vp = 'used to ' + b; break;
      case 'fut': vp = 'will ' + b; break;
      case 'cond': vp = 'would ' + b; break;
      case 'perf': vp = (he ? 'has ' : 'have ') + enPP(b); break;
      case 'plus': vp = 'had ' + enPP(b); break;
      case 'subj': return 'that ' + s + ' ' + b + (tail ? ' ' + tail : '');
    }
    return s + ' ' + vp + (tail ? ' ' + tail : '');
  }

  // ---- Example sentences: CORE.examples(v, t, p, rnd) -> 3 x {es, en, b:[before, form, after]} ----
  // Built from the verb's `ex` complements ([es, en]; en starts with the English base verb) and
  // the tense frames below. Verb flags: cls 'st' (state) or 'acc' (accident); neg (wishes negated);
  // ex3 {2:[], 5:[]} thing-subject templates (~ = verb). See notes/design-doc.md "Example sentences".
  Object.assign(EN_IRR, { wear: ['wore', 'worn'], lay: ['laid', 'laid'], prefer: ['preferred', 'preferred'], chat: ['chatted', 'chatted'] });
  const EN_DBL = ['run', 'swim', 'stop', 'plan', 'get', 'put', 'begin', 'forget', 'win', 'sit', 'shop', 'chat', 'travel', 'set', 'prefer'];
  function enIng(b) {
    if (/ie$/.test(b)) return b.slice(0, -2) + 'ying';
    if (/[^e]e$/.test(b) && b !== 'be') return b.slice(0, -1) + 'ing';
    return EN_DBL.includes(b) ? b + b.slice(-1) + 'ing' : b + 'ing';
  }
  // English verb phrase: {w: words, aux: adverbs go after the first word}
  function enV(b, kind, p) {
    const s3 = p === 2, was = p === 0 || p === 2 ? 'was' : 'were';
    if (b === 'can') return {
      pres: { w: ['can'], aux: 1 }, presneg: { w: ["can't"], aux: 1 }, past: { w: [was, 'able to'], aux: 1 }, prog: { w: [was, 'able to'], aux: 1 },
      used: { w: ['used to be able to'] }, will: { w: ['will', 'be able to'], aux: 1 }, would: { w: ['could'], aux: 1 },
      have: { w: [s3 ? 'has' : 'have', 'been able to'], aux: 1 }, had: { w: ['had', 'been able to'], aux: 1 }, to: { w: ['to be able to'] }
    }[kind];
    if (b === 'be' && /^(pres|presneg|past|prog)$/.test(kind)) return {
      pres: { w: [['am', 'are', 'is', 'are', 'are', 'are'][p]], aux: 1 },
      presneg: { w: [p === 0 ? 'am not' : s3 ? "isn't" : "aren't"], aux: 1 }, past: { w: [was], aux: 1 }, prog: { w: [was], aux: 1 }
    }[kind];
    return {
      pres: { w: [s3 ? en3(b) : b] }, presneg: { w: [s3 ? "doesn't" : "don't", b], aux: 1 }, past: { w: [enPast(b)] },
      prog: { w: [was, enIng(b)], aux: 1 }, used: { w: ['used to', b] }, will: { w: ['will', b], aux: 1 }, would: { w: ['would', b], aux: 1 },
      have: { w: [s3 ? 'has' : 'have', enPP(b)], aux: 1 }, had: { w: ['had', enPP(b)], aux: 1 }, to: { w: ['to', b] }
    }[kind];
  }
  function enVP(b, kind, p, adv) {
    const r = enV(b, kind, p), w = r.w.slice();
    if (adv) w.splice(r.aux ? 1 : 0, 0, adv);
    return { s: w.join(' '), aux: r.aux };
  }
  const CONTR = { am: "'m", are: "'re", will: "'ll", would: "'d", have: "'ve", had: "'d" };
  function enClause(subj, vp) {
    const m = vp.s.match(/^(\w+)(.*)$/);
    if (vp.aux && /^(I|you|we)$/.test(subj) && m && CONTR[m[1]] && !(subj !== 'I' && m[1] === 'am')) return subj + CONTR[m[1]] + m[2];
    return subj + ' ' + vp.s;
  }
  const EX_NAMES = [['Ane', 'a'], ['Iker', 'o'], ['Marta', 'a'], ['Jon', 'o']];
  const EX_PL = [['mis amigos', 'my friends'], ['mis padres', 'my parents'], ['mis compañeros', 'my classmates']];
  const EN_OBJ = ['me', 'you', '', 'us', 'you guys', ''];
  const EN_SUB = ['I', 'you', '', 'we', 'you guys', ''];
  // Frames per tense. es: [lead, after]; en: kind, adv (mid), lead, tail. Functions get the context c.
  const FR = {
    pres: {
      '': [{ es: ['Normalmente '], k: 'pres', adv: 'usually' }, { es: ['', ' los fines de semana'], k: 'pres', tail: 'at weekends' }, { es: ['', ' a menudo'], k: 'pres', adv: 'often' }],
      st: [{ es: ['Ahora '], k: 'pres', tail: 'now' }, { es: ['|todavía '], k: 'pres', adv: 'still' }, { es: ['', ', ¿no?'], k: 'pres', tail: ', right?' }],
      acc: [{ es: ['|siempre '], k: 'pres', adv: 'always' }, { es: ['', ' a menudo'], k: 'pres', adv: 'often' }, { es: ['|casi nunca '], k: 'pres', adv: 'hardly ever' }]
    },
    pret: [{ es: ['Ayer '], k: 'past', tail: 'yesterday' }, { es: ['', ' el sábado pasado'], k: 'past', tail: 'last Saturday' }, { es: ['El verano pasado, '], k: 'past', lead: 'Last summer, ' }],
    impf: {
      '': [
        { es: c => ['De pequeñ' + (c.pl ? 'os' : c.g) + ', '], k: 'used', lead: c => c.pl ? 'As children, ' : 'As a child, ' },
        { es: ['', ' todos los veranos'], k: 'used', tail: 'every summer' },
        { es: ['Cuando sonó el móvil, '], k: 'prog', lead: 'When the phone rang, ' }],
      st: [
        { es: c => ['Cuando |' + conj({ inf: 'vivir' }, 'impf', c.t3 ? 0 : c.p) + ' en Londres, '], k: 'past', pron: 1,
          lead: c => 'When ' + (c.t3 ? 'I' : c.enS) + ' lived in London, ' },
        { es: ['Antes '], k: 'used' },
        { es: ['En aquella época, '], k: 'past', lead: 'Back then, ' }],
      acc: [null, null, { es: ['En aquella época, ', ' a menudo'], k: 'past', adv: 'often', lead: 'Back then, ' }]
    },
    fut: [{ es: ['Mañana '], k: 'will', tail: 'tomorrow' }, { es: ['', ' la semana que viene'], k: 'will', tail: 'next week' }, { es: ['Seguro que '], k: 'will', lead: "I'm sure " }],
    cond: [{ es: ['Con más tiempo, '], k: 'would', lead: 'With more time, ' }, { es: ['En un mundo ideal, '], k: 'would', lead: 'In an ideal world, ' }, { es: ['Me dijeron que '], k: 'would', lead: 'They told me ' }],
    perf: [{ es: ['Hoy '], k: 'have', tail: 'today' }, { es: ['', ' esta semana'], k: 'have', tail: 'this week' }, { es: ['|ya '], k: 'have', adv: 'already' }],
    plus: [
      { es: c => [c.p === 0 ? 'Cuando llegaste, |ya ' : 'Cuando llegué, |ya '], k: 'had', adv: 'already', lead: c => c.p === 0 ? 'When you arrived, ' : 'When I arrived, ' },
      { es: ['|nunca ', ' antes'], k: 'had', adv: 'never', tail: 'before' },
      { es: ['Pensaba que '], k: 'had', lead: 'I thought ' }],
    subj: [
      { es: c => [c.neg ? 'Ojalá |no ' : 'Ojalá '], k: c => c.neg ? 'presneg' : 'pres', lead: 'I hope ' },
      { es: c => [(c.p === 0 ? 'Mis padres ' : '') + (c.neg ? (c.p === 0 ? 'no quieren' : 'No quiero') : (c.p === 0 ? 'quieren' : 'Quiero')) + ' que '], k: 'to', obj: 1,
        lead: c => (c.p === 0 ? 'My parents ' : 'I ') + (c.neg ? "don't want " : 'want ') },
      { es: c => ['Cuando ', ', ' + (c.t3 || c.p === 0 ? 'te aviso' : c.p === 3 ? 'te avisamos' : c.p === 4 ? 'avisadme' : 'avísame')], k: 'pres', lead: 'When ',
        tail: c => ', ' + (c.t3 || c.p === 0 ? "I'll let you know" : c.p === 3 ? "we'll let you know" : 'let me know') }]
  };
  const val = (x, c) => typeof x === 'function' ? x(c) : x;
  function frame(t, cls, i) {
    const f = FR[t];
    if (Array.isArray(f)) return f[i];
    return (f[cls] && f[cls][i]) || f[''][i];
  }
  const cap = s => s.replace(/^([^\p{L}]*)(\p{L})/u, (m, a, b) => a + b.toUpperCase());
  function examples(v, t, p, rnd) {
    rnd = rnd || Math.random;
    const form = conj(v, t, p), out = [], off = Math.floor(rnd() * 3);
    const t3 = v.ex3 && v.ex3[p], items = t3 || v.ex;
    for (let i = 0; i < 3; i++) {
      const name = EX_NAMES[Math.floor(rnd() * EX_NAMES.length)], pl = EX_PL[Math.floor(rnd() * EX_PL.length)];
      const c = { p, t3: !!t3, enS: p === 2 ? name[0] : p === 5 ? pl[1] : EN_SUB[p], neg: !!(v.neg || v.cls === 'acc'), pl: !t3 && p >= 3, g: p === 2 && !t3 ? name[1] : 'o' };
      const fr = frame(t, v.cls || '', i), es = val(fr.es, c);
      if (!items) { // fallback: no complements for this verb
        const L = es[0].replace('|', '');
        out.push({ b: [cap(L), L ? form : cap(form), (es[1] || '') + '.'], en: cap(english(v, t, p)) + '.' });
        continue;
      }
      const it = items[(i + off) % items.length];
      const sEs = t3 ? '' : p === 2 ? name[0] + ' ' : p === 5 ? pl[0] + ' ' : '';
      const gEs = it[0].replace(/\{o\}/g, p >= 3 && !t3 ? 'os' : c.g);
      const [a, b] = gEs.includes('~') ? gEs.split('~') : ['', ' ' + gEs];
      // a template's words before ~: a subject part ("el café", "a Ane") and clitics ("le") that stay next to the verb
      const cl = (a.match(/(?:^|\s)((?:(?:me|te|se|le|nos|os|les) )*)$/) || ['', ''])[1], sub = sEs + a.slice(0, a.length - cl.length);
      const L = fr.pron && t3 ? es[0].replace('|', '') : es[0]; // 'Cuando vivía en Londres' never takes a thing subject
      const pre = cap((L.includes('|') ? L.replace('|', sub) : L + sub) + cl), post = b + (es[1] || ''), f = /\p{L}/u.test(pre) ? form : cap(form);
      // English
      let enT = it[1], base, rest = '';
      if (t3) base = v.ex[0][1].split(' ')[0]; // template: English verb from the first complement
      else {
        if (/^(pret|perf|plus)$/.test(t) && v.enPret) enT = v.enPret + enT.replace(/^\S+/, ''); // saber: knew -> found out
        const k = enT.indexOf(' '); base = k < 0 ? enT : enT.slice(0, k); rest = k < 0 ? '' : enT.slice(k + 1);
      }
      const kind = val(fr.k, c), vp = enVP(base, kind, t3 ? (p === 5 ? 5 : 2) : p, fr.adv);
      let core;
      if (t3) core = enT.replace('~', vp.s);
      else {
        const subj = fr.pron && (p === 2 || p === 5) ? (p === 5 ? 'they' : name[1] === 'a' ? 'she' : 'he') : p === 2 ? name[0] : p === 5 ? pl[1] : fr.obj ? EN_OBJ[p] : EN_SUB[p];
        core = (fr.obj ? subj + ' ' + vp.s : enClause(subj, vp)) + (rest ? ' ' + rest : '');
      }
      const tail = val(fr.tail, c) || '';
      let en = (val(fr.lead, c) || '') + core + (tail ? (tail[0] === ',' ? tail : ' ' + tail) : '');
      en = cap(en); if (!/[?!.]$/.test(en)) en += '.';
      const end = /[?!]$/.test(post) ? '' : '.';
      out.push({ b: [pre, f, post + end], en });
    }
    out.forEach(o => { o.es = o.b.join(''); });
    return out;
  }


  // Habla: which key groups a spoken/typed answer contains. keys: 'a|b|c' (word starts; a trailing
  // space = whole word) or ['label', /regex/]. Accents, case and punctuation ignored.
  const said = s => ' ' + plain(norm(s)).replace(/[^a-z0-9ñ ]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  function speakCheck(text, keys) {
    const t = said(text);
    return keys.map(k => Array.isArray(k) ? k[1].test(t) : k.split('|').some(w => t.includes(' ' + plain(w.toLowerCase()))));
  }
  const keyLabel = k => Array.isArray(k) ? k[0] : k.split('|').slice(0, 3).map(w => w.trim()).join(' / ') + (k.split('|').length > 3 ? '…' : '');

  const CORE = { PERS, TENSES, T_NAME, T_SHORT, T_EN, BOTS, conj, table, participle, isIrregular, check, norm, plain, wrongAnswer, botTry, split, chips, choices, english, examples, speakCheck, keyLabel };
  if (typeof module !== 'undefined' && module.exports) module.exports = CORE;
  else root.CORE = CORE;
})(this);
