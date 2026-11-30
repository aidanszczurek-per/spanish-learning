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

  const CORE = { PERS, TENSES, T_NAME, T_SHORT, T_EN, BOTS, conj, table, participle, isIrregular, check, norm, plain, wrongAnswer, botTry };
  if (typeof module !== 'undefined' && module.exports) module.exports = CORE;
  else root.CORE = CORE;
})(this);
