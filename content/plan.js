/* The daily plan: one topic per day, like a Lacunza class day.
   t: tenses for verb games · g: grammar topic (GRAMMAR_TOPICS id, or 'mix') · v: vocab topic (VOCAB_TOPICS id)
   game: 'tres' or 'bomba' for the day's 1v1 / group game · irr: irregular verbs only.
   After day 20 the plan loops (Ronda 2, 3…). Each day = Tarjetas, Rellena, Empareja (odd days) / ¿Qué es? (even days), the game, Habla (index.html dayActs). */
var PLAN = [
  { title: 'El pasado: ¿qué hiciste?', t: ['pret'], g: 'ind-imp', v: 'viajes', game: 'tres' },
  { title: 'Cuando era pequeño…', t: ['impf'], g: 'ind-imp', v: 'emociones', game: 'bomba' },
  { title: 'Hoy he… / Ayer…', t: ['perf', 'pret'], g: 'perf-ind', v: 'trabajo', game: 'tres' },
  { title: 'Ya había…', t: ['plus'], g: 'plusc', v: 'casa', game: 'bomba' },
  { title: '¿Por o para?', t: ['pres', 'pret'], g: 'por-para', v: 'ciudad', game: 'tres' },
  { title: 'Ojalá… (deseos)', t: ['subj'], g: 'subj-deseos', v: 'fiesta', game: 'bomba' },
  { title: 'En el médico: consejos', t: ['subj'], g: 'subj-emo', v: 'medico', game: 'tres' },
  { title: 'Planes: futuro y condicional', t: ['fut', 'cond'], g: 'fut-cond', v: 'comida', game: 'bomba' },
  { title: 'Repaso: todos los pasados', t: ['pret', 'impf', 'plus'], g: 'ind-imp', v: 'viajes', game: 'tres' },
  { title: '¿Subjuntivo o indicativo?', t: ['subj', 'pres'], g: 'subj-emo', v: 'emociones', game: 'bomba' },
  { title: 'La ciudad: ventajas y desventajas', t: ['pres', 'cond'], g: 'por-para', v: 'ciudad', game: 'tres' },
  { title: 'Organizar una fiesta', t: ['subj', 'fut'], g: 'subj-deseos', v: 'fiesta', game: 'bomba' },
  { title: 'Buscar piso', t: ['subj', 'cond'], g: 'fut-cond', v: 'casa', game: 'tres' },
  { title: 'La entrevista de trabajo', t: ['perf', 'cond'], g: 'perf-ind', v: 'trabajo', game: 'bomba' },
  { title: 'Contar una historia', t: ['pret', 'impf', 'plus'], g: 'plusc', v: 'viajes', game: 'tres' },
  { title: 'La salud', t: ['subj', 'pret'], g: 'subj-emo', v: 'medico', game: 'bomba' },
  { title: 'Los irregulares fuertes', t: ['pret'], irr: true, g: 'ind-imp', v: 'comida', game: 'tres' },
  { title: 'Repaso: por y para', t: ['pres', 'fut'], g: 'por-para', v: 'trabajo', game: 'bomba' },
  { title: 'Gran repaso del subjuntivo', t: ['subj'], g: 'subj-deseos', v: 'emociones', game: 'tres' },
  { title: 'Examen final B1', t: ['pres', 'pret', 'impf', 'perf', 'plus', 'fut', 'cond', 'subj'], g: 'mix', v: 'ciudad', game: 'bomba' }
];
