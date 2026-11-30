/* Verbs. Regular verbs need only inf + en; the engine (js/core.js) builds every form.
   Irregular fields: sc (stem change 'e>ie','o>ue','e>i','u>ue'), yo (irregular yo present),
   pretStem (strong preterite), futStem (future/conditional), pp (participle),
   over {pres|pret|impf|subj: [6 forms]} for fully irregular tenses.
   Adding a verb: notes/content-guide.md. Check with: node Tools/check_content.mjs */
var VERBS = [
  // ---- regular -ar ----
  { inf: 'hablar', en: 'to speak' },
  { inf: 'trabajar', en: 'to work' },
  { inf: 'estudiar', en: 'to study' },
  { inf: 'viajar', en: 'to travel' },
  { inf: 'comprar', en: 'to buy' },
  { inf: 'cocinar', en: 'to cook' },
  { inf: 'bailar', en: 'to dance' },
  { inf: 'escuchar', en: 'to listen' },
  { inf: 'llamar', en: 'to call' },
  { inf: 'llevar', en: 'to carry, to wear' },
  { inf: 'tomar', en: 'to take, to have (a drink)' },
  { inf: 'ayudar', en: 'to help' },
  { inf: 'esperar', en: 'to wait, to hope' },
  { inf: 'necesitar', en: 'to need' },
  { inf: 'preparar', en: 'to prepare' },
  { inf: 'invitar', en: 'to invite' },
  { inf: 'celebrar', en: 'to celebrate' },
  { inf: 'alquilar', en: 'to rent' },
  { inf: 'visitar', en: 'to visit' },
  { inf: 'olvidar', en: 'to forget' },
  { inf: 'ganar', en: 'to win, to earn' },
  { inf: 'gastar', en: 'to spend (money)' },
  { inf: 'terminar', en: 'to finish' },
  { inf: 'mirar', en: 'to look at' },
  { inf: 'cantar', en: 'to sing' },
  { inf: 'nadar', en: 'to swim' },
  { inf: 'caminar', en: 'to walk' },
  { inf: 'descansar', en: 'to rest' },
  { inf: 'limpiar', en: 'to clean' },
  { inf: 'quedar', en: 'to meet up, to remain' },
  { inf: 'ducharse', en: 'to have a shower' },
  { inf: 'mudarse', en: 'to move house' },
  // spelling changes (-car, -gar, -zar)
  { inf: 'buscar', en: 'to look for' },
  { inf: 'tocar', en: 'to touch, to play (an instrument)' },
  { inf: 'explicar', en: 'to explain' },
  { inf: 'sacar', en: 'to take out' },
  { inf: 'llegar', en: 'to arrive' },
  { inf: 'pagar', en: 'to pay' },
  { inf: 'organizar', en: 'to organise' },
  // stem-changing -ar
  { inf: 'pensar', en: 'to think', sc: 'e>ie' },
  { inf: 'cerrar', en: 'to close', sc: 'e>ie' },
  { inf: 'recomendar', en: 'to recommend', sc: 'e>ie' },
  { inf: 'empezar', en: 'to start', sc: 'e>ie' },
  { inf: 'despertarse', en: 'to wake up', sc: 'e>ie' },
  { inf: 'encontrar', en: 'to find', sc: 'o>ue' },
  { inf: 'contar', en: 'to count, to tell', sc: 'o>ue' },
  { inf: 'costar', en: 'to cost', sc: 'o>ue' },
  { inf: 'recordar', en: 'to remember', sc: 'o>ue' },
  { inf: 'probar', en: 'to try, to taste', sc: 'o>ue' },
  { inf: 'almorzar', en: 'to have lunch', sc: 'o>ue' },
  { inf: 'acostarse', en: 'to go to bed', sc: 'o>ue' },
  { inf: 'jugar', en: 'to play (a game)', sc: 'u>ue' },
  // ---- regular -er ----
  { inf: 'comer', en: 'to eat' },
  { inf: 'beber', en: 'to drink' },
  { inf: 'aprender', en: 'to learn' },
  { inf: 'comprender', en: 'to understand' },
  { inf: 'vender', en: 'to sell' },
  { inf: 'correr', en: 'to run' },
  { inf: 'deber', en: 'to have to, to owe' },
  { inf: 'leer', en: 'to read' },
  { inf: 'creer', en: 'to believe' },
  { inf: 'romper', en: 'to break', pp: 'roto' },
  // stem-changing -er
  { inf: 'volver', en: 'to come back', sc: 'o>ue', pp: 'vuelto' },
  { inf: 'devolver', en: 'to give back', sc: 'o>ue', pp: 'devuelto' },
  { inf: 'entender', en: 'to understand', sc: 'e>ie' },
  { inf: 'perder', en: 'to lose, to miss', sc: 'e>ie' },
  { inf: 'doler', en: 'to hurt', sc: 'o>ue' },
  { inf: 'poder', en: 'can, to be able', sc: 'o>ue', pretStem: 'pud', futStem: 'podr' },
  { inf: 'querer', en: 'to want, to love', sc: 'e>ie', pretStem: 'quis', futStem: 'querr' },
  // ---- regular -ir ----
  { inf: 'vivir', en: 'to live' },
  { inf: 'escribir', en: 'to write', pp: 'escrito' },
  { inf: 'abrir', en: 'to open', pp: 'abierto' },
  { inf: 'recibir', en: 'to receive' },
  { inf: 'decidir', en: 'to decide' },
  { inf: 'compartir', en: 'to share' },
  { inf: 'subir', en: 'to go up' },
  { inf: 'descubrir', en: 'to discover', pp: 'descubierto' },
  // stem-changing -ir
  { inf: 'sentir', en: 'to feel, to be sorry', sc: 'e>ie' },
  { inf: 'preferir', en: 'to prefer', sc: 'e>ie' },
  { inf: 'divertirse', en: 'to have fun', sc: 'e>ie' },
  { inf: 'dormir', en: 'to sleep', sc: 'o>ue' },
  { inf: 'morir', en: 'to die', sc: 'o>ue', pp: 'muerto' },
  { inf: 'pedir', en: 'to ask for, to order', sc: 'e>i' },
  { inf: 'repetir', en: 'to repeat', sc: 'e>i' },
  { inf: 'servir', en: 'to serve', sc: 'e>i' },
  { inf: 'vestirse', en: 'to get dressed', sc: 'e>i' },
  { inf: 'seguir', en: 'to follow, to carry on', sc: 'e>i' },
  { inf: 'elegir', en: 'to choose', sc: 'e>i' },
  { inf: 'construir', en: 'to build' },
  // ---- irregular ----
  {
    inf: 'ser', en: 'to be (permanent)', pp: 'sido', over: {
      pres: ['soy', 'eres', 'es', 'somos', 'sois', 'son'],
      pret: ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'],
      impf: ['era', 'eras', 'era', 'éramos', 'erais', 'eran'],
      subj: ['sea', 'seas', 'sea', 'seamos', 'seáis', 'sean']
    }
  },
  {
    inf: 'estar', en: 'to be (state, place)', pretStem: 'estuv', over: {
      pres: ['estoy', 'estás', 'está', 'estamos', 'estáis', 'están'],
      subj: ['esté', 'estés', 'esté', 'estemos', 'estéis', 'estén']
    }
  },
  {
    inf: 'ir', en: 'to go', over: {
      pres: ['voy', 'vas', 'va', 'vamos', 'vais', 'van'],
      pret: ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'],
      impf: ['iba', 'ibas', 'iba', 'íbamos', 'ibais', 'iban'],
      subj: ['vaya', 'vayas', 'vaya', 'vayamos', 'vayáis', 'vayan']
    }
  },
  {
    inf: 'dar', en: 'to give', over: {
      pres: ['doy', 'das', 'da', 'damos', 'dais', 'dan'],
      pret: ['di', 'diste', 'dio', 'dimos', 'disteis', 'dieron'],
      subj: ['dé', 'des', 'dé', 'demos', 'deis', 'den']
    }
  },
  {
    inf: 'ver', en: 'to see', pp: 'visto', over: {
      pres: ['veo', 'ves', 've', 'vemos', 'veis', 'ven'],
      pret: ['vi', 'viste', 'vio', 'vimos', 'visteis', 'vieron'],
      impf: ['veía', 'veías', 'veía', 'veíamos', 'veíais', 'veían']
    }
  },
  {
    inf: 'saber', en: 'to know (facts)', yo: 'sé', pretStem: 'sup', futStem: 'sabr', over: {
      subj: ['sepa', 'sepas', 'sepa', 'sepamos', 'sepáis', 'sepan']
    }
  },
  {
    inf: 'oír', en: 'to hear', yo: 'oigo', futStem: 'oir', over: {
      pres: ['oigo', 'oyes', 'oye', 'oímos', 'oís', 'oyen'],
      pret: ['oí', 'oíste', 'oyó', 'oímos', 'oísteis', 'oyeron']
    }
  },
  { inf: 'tener', en: 'to have', sc: 'e>ie', yo: 'tengo', pretStem: 'tuv', futStem: 'tendr' },
  { inf: 'venir', en: 'to come', sc: 'e>ie', yo: 'vengo', pretStem: 'vin', futStem: 'vendr' },
  { inf: 'decir', en: 'to say, to tell', sc: 'e>i', yo: 'digo', pretStem: 'dij', futStem: 'dir', pp: 'dicho' },
  { inf: 'hacer', en: 'to do, to make', yo: 'hago', pretStem: 'hic', futStem: 'har', pp: 'hecho' },
  { inf: 'poner', en: 'to put', yo: 'pongo', pretStem: 'pus', futStem: 'pondr', pp: 'puesto' },
  { inf: 'salir', en: 'to go out, to leave', yo: 'salgo', futStem: 'saldr' },
  { inf: 'traer', en: 'to bring', yo: 'traigo', pretStem: 'traj' },
  { inf: 'caer', en: 'to fall', yo: 'caigo' },
  { inf: 'conocer', en: 'to know (people, places)', yo: 'conozco' },
  { inf: 'ofrecer', en: 'to offer', yo: 'ofrezco' },
  { inf: 'parecer', en: 'to seem', yo: 'parezco' },
  { inf: 'conducir', en: 'to drive', yo: 'conduzco', pretStem: 'conduj' },
  { inf: 'traducir', en: 'to translate', yo: 'traduzco', pretStem: 'traduj' }
];
