/* ¿Cómo lo diría un nativo?: build the natural Spanish for an English sentence, one piece at a time.
   Row: [English, [parts...]]. A part is either fixed Spanish text (a string, shown from the start)
   or a blank: [natural, word-for-word copy, near miss, English words it matches, why].
   - The natural option must be what a speaker from northern Spain would say (neutral, news Spanish).
   - The copy is the literal translation a learner would make; the near miss is a small grammar slip.
     Neither may also be correct, natural Spanish.
   - "English words it matches" must appear exactly in the English sentence (it gets highlighted).
   - Parts are joined with spaces; spaces before , . ? ! : and after ¿ are removed.
   Append new rows at the END (ids na1, na2… follow the order, and progress is saved per id).
   Check with: node Tools/check_content.mjs */
var NATURAL = [
  // ---- rutina
  ["I usually wake up around seven, but it takes me ages to get out of bed, especially in winter.", [
    ["Suelo despertarme", "Usualmente me despierto", "Suelo despierto", "I usually wake up", "“Soler” + infinitive is the everyday way to say “usually”."],
    ["sobre las siete", "alrededor siete", "sobre siete", "around seven", "“Sobre las siete” or “a eso de las siete”: times need “las”."],
    ", pero",
    ["me cuesta muchísimo levantarme", "me toma años salir de la cama", "me cuesta muchísimo de levantarme", "it takes me ages to get out of bed", "“Me cuesta” = I find it hard. “Me toma años” is a word-for-word copy."],
    ", sobre todo en invierno."]],
  ["I've been going to the gym for two years, but I still haven't got used to getting up early.", [
    ["Llevo dos años yendo", "He estado yendo por dos años", "Llevo dos años ir", "I've been going to the gym for two years", "“Llevar” + time + -ando/-iendo = have been doing something for…"],
    "al gimnasio, pero",
    ["todavía no me he acostumbrado a", "todavía no he conseguido usado a", "todavía no me he acostumbrado de", "I still haven't got used to", "“Acostumbrarse a” = get used to."],
    ["madrugar", "conseguir arriba temprano", "madrugarme", "getting up early", "One verb, “madrugar”, means to get up early."],
    "."]],
  ["I'm always running late in the mornings, so I tend to grab a coffee on the way to work.", [
    ["Por las mañanas", "En las mañanas", "Por la mañanas", "in the mornings", "In Spain it is “por la mañana / por las mañanas”."],
    ["siempre voy tarde", "siempre estoy corriendo tarde", "siempre voy tardes", "I'm always running late", "“Ir tarde” = to be running late."],
    ", así que",
    ["suelo tomarme un café", "tiendo a agarrar un café", "suelo tomar me un café", "I tend to grab a coffee", "In Spain you “tomarse” a coffee; “agarrar” sounds Latin American."],
    ["de camino al trabajo", "en el camino a trabajo", "de camino a el trabajo", "on the way to work", "“De camino a” = on the way to; a + el → al."],
    "."]],
  // ---- pasado
  ["The rain hasn't stopped all day, so we've ended up staying in and watching films.", [
    ["No ha parado de llover", "La lluvia no ha parado", "No ha parado llover", "The rain hasn't stopped", "Spanish uses the verb: “no parar de llover”, with “de”."],
    "en todo el día, así que",
    ["al final nos hemos quedado", "hemos terminado arriba quedando", "al final hemos quedado", "we've ended up staying", "“Al final” = ended up. Keep “nos”: “hemos quedado” means “we've arranged to meet”."],
    "en casa",
    ["viendo pelis", "mirando películas", "ver pelis", "watching films", "You “ver” a film, not “mirar”; after “quedarse” use the -ndo form."],
    "."]],
  ["I'd just got home when my phone rang. It was my sister asking if I fancied going out for dinner.", [
    ["Acababa de llegar", "Justo había conseguido", "Acabé de llegar", "I'd just got", "“Acabar de” + infinitive = have just done; in the past, “acababa de”."],
    "a casa cuando",
    ["sonó el móvil", "mi teléfono sonó", "sonaba el móvil", "my phone rang", "Drop “my” when it is obvious, and put the verb first. A sudden event → indefinido."],
    ". Era mi hermana para preguntarme si",
    ["me apetecía", "yo fantaseaba", "me apetece", "I fancied", "“Apetecer” works like “gustar”; after a past verb, “me apetecía”."],
    ["salir a cenar", "ir fuera para cena", "salir de cenar", "going out for dinner", "“Salir a cenar” = go out for dinner."],
    "."]],
  ["When I was little I used to hate vegetables, but now I love them.", [
    ["De pequeño", "Cuando era poco", "Cuando fui pequeño", "When I was little", "“De pequeño” = when I was little. “Poco” is for amounts."],
    ["odiaba", "solía a odiar", "odié", "I used to hate", "“Used to” is just the imperfecto (or “solía” with no “a”)."],
    "la verdura, pero ahora",
    ["me encanta", "yo los amo", "me encantan", "I love them", "“Encantar” works like “gustar” and agrees with “la verdura” (singular)."],
    "."]],
  // ---- futuro
  ["I'm thinking of moving to Madrid next year, but it depends on whether I find a proper job.", [
    ["Estoy pensando en mudarme", "Estoy pensando de moverme", "Estoy pensando en mudar", "I'm thinking of moving", "“Pensar en” + infinitive; “mudarse” = move house (“moverse” is just to move about)."],
    "a Madrid",
    ["el año que viene", "el siguiente año", "en el año que viene", "next year", "“El año que viene” or “el próximo año”. “El año siguiente” = the year after some other point."],
    ", pero",
    ["depende de que encuentre", "depende en si encuentro", "depende de que encuentro", "it depends on whether I find", "“Depender de”, never “en”. With “de que”, use the subjunctive."],
    ["un trabajo en condiciones", "un trabajo propio", "un trabajo en condición", "a proper job", "“En condiciones” = proper, decent. “Propio” means “my own”."],
    "."]],
  ["As soon as I finish this course, I'll have more time to see friends and do some sport.", [
    ["En cuanto termine", "Tan pronto como terminaré", "En cuanto termino", "As soon as I finish", "For the future, “en cuanto” takes the subjunctive."],
    "este curso, tendré más tiempo para",
    ["quedar con amigos", "ver amigos", "quedar amigos", "see friends", "“Quedar con” = meet up with. (“Ver” needs “a” for people.)"],
    "y",
    ["hacer deporte", "jugar algún deporte", "hacer el deporte", "do some sport", "“Hacer deporte”, no article. “Jugar” is for a specific game."],
    "."]],
  ["By the time you get here we'll have already had dinner, so eat before you come.", [
    ["Cuando llegues", "Por el tiempo que llegas", "Cuando llegarás", "By the time you get here", "“Cuando” + subjunctive for the future. “Por el tiempo” is a word-for-word copy."],
    ",",
    ["ya habremos cenado", "ya habremos tenido cena", "ya habríamos cenado", "we'll have already had dinner", "Future perfect: “habremos cenado”. Dinner is a verb: “cenar”."],
    ", así que",
    ["ven cenado", "come antes de que vengas", "ven cenando", "eat before you come", "“Ven cenado” = come having eaten: short and very Spanish."],
    "."]],
  // ---- vacaciones
  ["We had a great time in Portugal, although it was boiling and we got sunburnt on the first day.", [
    ["Nos lo pasamos genial", "Tuvimos un gran tiempo", "Nos pasamos genial", "We had a great time", "“Pasarlo bien / genial” = have a good time. Keep the “lo”."],
    "en Portugal, aunque",
    ["hacía un calor horrible", "estaba hirviendo", "era un calor horrible", "it was boiling", "Weather uses “hacer”: “hacía calor”. “Hirviendo” is for water."],
    "y",
    ["nos quemamos", "conseguimos quemados", "nos quemábamos", "we got sunburnt", "“Quemarse” = to get sunburnt. “Get” + adjective is often a reflexive verb."],
    ["el primer día", "en el primer día", "el uno día", "on the first day", "Days take no preposition: “el primer día”, “el lunes”."],
    "."]],
  ["We're really looking forward to the holidays, but we haven't booked anything yet because flights are so expensive.", [
    ["Tenemos muchas ganas de que lleguen", "Estamos mirando adelante a", "Tenemos muchas ganas de que llegan", "We're really looking forward to", "“Tener ganas de que” + subjunctive = look forward to."],
    "las vacaciones, pero",
    ["todavía no hemos reservado nada", "no hemos reservado algo todavía", "todavía no reservamos nada", "we haven't booked anything yet", "Double negative “no … nada”; in Spain, recent things take the pretérito perfecto."],
    "porque los vuelos están",
    ["carísimos", "así caros", "muy carísimos", "so expensive", "“-ísimo” = really / so. It already means “very”, so no “muy”."],
    "."]],
  ["If I could go anywhere, I'd go to Japan, although it would cost me an arm and a leg.", [
    ["Si pudiera ir", "Si podría ir", "Si podía ir", "If I could go", "“Si” + imperfect subjunctive for imagined situations; never “si podría”."],
    ["a cualquier sitio", "a dondequiera", "a ningún sitio", "anywhere", "“Cualquier sitio” = anywhere at all. “Ningún sitio” = nowhere."],
    ", iría a Japón, aunque",
    ["me costaría un ojo de la cara", "me costaría un brazo y una pierna", "me costara un ojo de la cara", "it would cost me an arm and a leg", "The Spanish idiom is “un ojo de la cara”."],
    "."]],
  // ---- obligaciones
  ["I need to get my hair cut and sort out some paperwork before the summer.", [
    ["Tengo que cortarme el pelo", "Necesito conseguir mi pelo cortado", "Tengo que cortar el pelo", "I need to get my hair cut", "“Cortarse el pelo” even when a hairdresser does it. Without “me” you cut someone else's."],
    "y",
    ["arreglar unos papeles", "ordenar fuera algún papeleo", "arreglar unas papeles", "sort out some paperwork", "“Arreglar papeles” = sort out paperwork."],
    ["antes del verano", "antes de verano", "antes de el verano", "before the summer", "Seasons keep the article, and de + el → del."],
    "."]],
  ["There's no need to bring anything tonight, but if you feel like it, you could buy some bread on the way.", [
    ["No hace falta que traigas nada", "No hay necesidad de traer algo", "No hace falta que traes nada", "There's no need to bring anything", "“No hace falta que” + subjunctive, and “no … nada”, not “algo”."],
    "esta noche, pero si",
    ["te apetece", "sientes como", "te apeteces", "you feel like it", "“Apetecer” = feel like; it works like “gustar”."],
    ", podrías comprar",
    ["pan", "unos panes", "el pan", "some bread", "Uncountable things usually take no word for “some”: “compra pan”."],
    ["de camino", "en el camino", "del camino", "on the way", "“De camino” = on the way."],
    "."]],
  ["Remind me to call the landlord tomorrow: the boiler's broken again and I've had cold showers all week.", [
    ["Recuérdame que llame", "Recuérdame a llamar", "Recuérdame que llamo", "Remind me to call", "“Recordar a alguien que” + subjunctive."],
    "al casero mañana, que",
    ["la caldera se ha vuelto a estropear", "la caldera ha roto de nuevo", "la caldera ha vuelto a estropear", "the boiler's broken again", "“Volver a” + infinitive = again. Machines “se estropean” / “se rompen”, with “se”."],
    "y",
    ["llevo toda la semana duchándome con agua fría", "he tenido duchas frías toda la semana", "llevo toda la semana duchando con agua fría", "I've had cold showers all week", "“Llevar” + time + -ndo = have been doing; “ducharse con agua fría”."],
    "."]],
  // ---- situaciones
  ["Could I get the bill when you have a moment? Is it okay to pay by card?", [
    "¿",
    ["Me cobras", "Puedo conseguir la cuenta", "Me cobres", "Could I get the bill", "“¿Me cobras?” is the usual way to ask for the bill in a Spanish bar."],
    ["cuando puedas", "cuando tienes un momento", "cuando podrás", "when you have a moment", "“Cuando” + subjunctive: “cuando puedas”."],
    "? ¿Se puede pagar",
    ["con tarjeta", "por tarjeta", "en tarjeta", "by card", "“Pagar con tarjeta” or “en efectivo”."],
    "?"]],
  ["I've had a sore throat since Monday and I can't shake this cough, so I'm going to the doctor.", [
    ["Me duele la garganta desde el lunes", "He tenido una garganta dolorida desde el lunes", "Me duelo la garganta desde el lunes", "I've had a sore throat since Monday", "Still going on → present: “me duele … desde”. Body parts take “la”, not “mi”."],
    "y",
    ["no se me quita esta tos", "no puedo sacudir esta tos", "no me se quita esta tos", "I can't shake this cough", "“No se me quita” = it won't go away. The order is se + me."],
    ", así que voy a ir",
    ["al médico", "a el médico", "en el médico", "to the doctor", "a + el → al. In Spain you go “al médico”."],
    "."]],
  ["Excuse me, I think you've given me the wrong change. I gave you twenty, not ten.", [
    ["Perdona", "Excúsame", "Disculpa a mí", "Excuse me", "“Perdona” or “disculpa” to get someone's attention."],
    ", creo que",
    ["me has dado mal el cambio", "me has dado el cambio equivocado", "me has dado malo el cambio", "you've given me the wrong change", "“Dar mal el cambio” = give the wrong change; “mal” goes with the verb."],
    ". Te he dado",
    ["veinte, no diez", "un veinte, no un diez", "veinte, no a diez", "twenty, not ten", "Notes are just numbers: “te he dado veinte”."],
    "."]],
  // ---- trabajo
  ["I'm snowed under at the moment because half the team is off sick and the deadline is on Friday.", [
    ["Estoy hasta arriba de trabajo", "Estoy nevado debajo", "Estoy hasta arriba del trabajo", "I'm snowed under", "“Estar hasta arriba (de trabajo)” = snowed under."],
    ["ahora mismo", "en el momento", "ahora mismos", "at the moment", "“Ahora mismo” or “en este momento”. “En el momento” means at that exact moment."],
    "porque",
    ["la mitad del equipo está de baja", "medio el equipo está enfermo fuera", "la mitad del equipo está en baja", "half the team is off sick", "“La mitad de” = half of; “estar de baja” = off sick."],
    "y la entrega es",
    ["el viernes", "en viernes", "en el viernes", "on Friday", "Days take “el” and no preposition: “el viernes”."],
    "."]],
  ["My boss wants me to give a presentation tomorrow, so I'll probably stay late to get it done.", [
    ["Mi jefe quiere que haga", "Mi jefe me quiere a dar", "Mi jefe quiere que hago", "My boss wants me to give", "“Querer que” + subjunctive when you want someone else to act. You “hacer” a presentation."],
    "una presentación mañana, así que",
    ["seguramente me quedaré hasta tarde", "probablemente me quedaré tarde", "seguramente quedaré hasta tarde", "I'll probably stay late", "“Quedarse hasta tarde” = stay late (with “me”). “Seguramente” is the everyday “probably”."],
    "para",
    ["terminarla", "conseguirla hecha", "terminarlo", "to get it done", "“Get it done” is just “terminarla”: “la” = la presentación."],
    "."]]
].map((r, i) => ({ id: 'na' + (i + 1), en: r[0], p: r[1] }));
