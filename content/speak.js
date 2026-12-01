/* Speaking cards for Habla, one set per vocab topic (VOCAB_TOPICS id).
   q: the question (read aloud) · s: the structure to use (shown under the question)
   k: key groups; the answer needs one item from each group. A group is 'a|b|c' (matched at the
      start of a word, accents and case ignored, so 'simpatic' matches simpático/simpática; end an
      item with a space to match a whole word: 'es ') or ['label', /regex/] for patterns.
   ex: two example answers (Spain Spanish, B1).
   Check with: node Tools/check_content.mjs */
var PERF_RX = /\b(he|has|ha|hemos|habeis|han) (\w+(ado|ido|to|cho|sto)|visto|hecho|dicho|escrito|vuelto|puesto|abierto|roto)\b/;
var PLUS_RX = /\b(habia|habias|habiamos|habiais|habian) \w+(ado|ido|to|cho|sto)\b/;

var SPEAK = {
  medico: [
    { q: 'Tu amigo tiene fiebre y tos desde hace tres días. ¿Qué le recomiendas?', s: 'Te recomiendo que + subjuntivo',
      k: ['recomiendo que|aconsejo que|es mejor que|es importante que|deberías', 'vayas|tomes|descanses|bebas|pidas|llames|te quedes|duermas|ir |tomar|descansar|beber'],
      ex: ['Te recomiendo que vayas al médico de cabecera y que descanses mucho.', 'Es importante que bebas mucha agua y que tomes algo para la fiebre.'] },
    { q: 'Llamas al centro de salud. Pide una cita y explica qué te pasa.', s: 'Quería… / Me duele… / Tengo…',
      k: ['quería|quisiera|me gustaría|necesito', 'cita', 'me duele|me duelen|tengo|estoy'],
      ex: ['Hola, quería pedir una cita con el médico de cabecera. Tengo fiebre y me duele la garganta.', 'Buenos días, necesito una cita para hoy, por favor. Estoy mareado y tengo mucha tos.'] },
    { q: '¿Cuándo fue la última vez que estuviste enfermo? ¿Qué te pasó?', s: 'Pretérito indefinido + imperfecto',
      k: ['estuve|tuve|fui|me puse|cogí|pillé', 'tenía|estaba|me dolía|me sentía|era '],
      ex: ['El invierno pasado cogí un resfriado muy fuerte. Tenía fiebre y me dolía todo.', 'Hace dos meses fui a urgencias porque estaba muy mareado.'] },
    { q: 'Eres médico. Un paciente duerme poco y tiene mucho estrés. Dale tres consejos.', s: 'Le aconsejo que + subjuntivo / Tiene que…',
      k: ['aconsejo que|recomiendo que|tiene que|debe|es importante que', 'duerma|haga|descanse|camine|coma|beba|tome|deje de|trabaje menos|dormir|hacer|descansar'],
      ex: ['Le aconsejo que duerma ocho horas y que haga deporte tres veces por semana.', 'Tiene que trabajar menos, y le recomiendo que deje de tomar café por la tarde.'] },
    { q: 'Tu compañera de piso está enferma. ¿Qué le deseas?', s: 'Espero que / Ojalá + subjuntivo',
      k: ['espero que|ojalá|que te mejores', 'te mejores|estés|te pongas|se te pase|descanses|puedas'],
      ex: ['¡Que te mejores! Espero que te pongas bien pronto.', 'Ojalá se te pase la fiebre mañana y puedas volver al trabajo.'] }
  ],
  fiesta: [
    { q: 'Vas a organizar una fiesta sorpresa para el cumpleaños de una amiga. ¿Qué vas a preparar?', s: 'Voy a + infinitivo / futuro',
      k: ['voy a|vamos a|compraré|prepararé|invitaré|haremos|habrá|compraremos|prepararemos', 'tarta|globos|bebidas|pintxos|invitados|decoración|regalo|música|velas|hielo|sorpresa'],
      ex: ['Voy a comprar una tarta y globos, y vamos a preparar pintxos para todos.', 'Invitaré a sus amigos del trabajo y habrá mucha música y bebidas.'] },
    { q: 'Invita a tus amigos a la fiesta: ¿cuándo es, dónde y qué tienen que traer?', s: 'Os invito a… / Traed…',
      k: ['os invito|te invito|estáis invitados|estáis todos invitados|invito|venid', 'el sábado|el viernes|el domingo|a las|en mi casa|en mi piso|en casa', 'traed|trae |traer|traigáis|traigas'],
      ex: ['¡Os invito a mi fiesta el sábado a las nueve en mi piso! Traed algo para beber.', 'Estáis todos invitados el viernes en mi casa. Solo tenéis que traer hielo y buen humor.'] },
    { q: '¿Qué esperas que pase en tu fiesta?', s: 'Espero que / Ojalá + subjuntivo',
      k: ['ojalá|espero que', 'venga|vengan|haga|haya|guste|salga|se divierta|se diviertan|no llueva|esté|estén|lo pasen|lo pasemos'],
      ex: ['Ojalá venga mucha gente y no llueva.', 'Espero que a todos les guste la comida y que lo pasemos genial.'] },
    { q: 'Los vecinos se quejan del ruido de tu fiesta. ¿Qué les dices?', s: 'Lo siento… / Le prometo que + futuro',
      k: ['perdón|lo siento|perdone|perdonad|disculpe|disculpa|disculpen', 'bajaremos|bajamos|vamos a bajar|prometo|terminaremos|apagamos|apagaremos|no volverá|acabaremos'],
      ex: ['Lo siento mucho. Bajamos la música ahora mismo, se lo prometo.', 'Disculpe, no queríamos molestar. Terminaremos antes de las doce.'] },
    { q: 'Cuenta la mejor fiesta en la que has estado.', s: 'Pretérito indefinido + imperfecto',
      k: ['fue |fui |hubo|vinieron|bailamos|celebramos|hicimos|estuvimos', 'había|era |estaba|estaban|hacía|tenía'],
      ex: ['La mejor fue en la playa de la Zurriola. Hacía calor, había mucha gente y bailamos hasta las cinco.', 'Fue el cumpleaños de mi hermano: era una sorpresa y él no sabía nada.'] }
  ],
  ciudad: [
    { q: '¿Qué ventajas tiene vivir en una ciudad grande?', s: 'Una ventaja es que… / Lo bueno es que…',
      k: ['ventaja|lo bueno|lo mejor|me gusta|me encanta', 'transporte|museos|vida nocturna|tiendas|trabajo|oferta cultural|cines|restaurantes|oportunidades|conciertos'],
      ex: ['Una ventaja es que hay mucho transporte público y no necesitas coche.', 'Lo bueno es que la oferta cultural es enorme: museos, conciertos, cines…'] },
    { q: '¿Y qué desventajas tiene?', s: 'Lo malo es que… / El problema es que…',
      k: ['desventaja|lo malo|lo peor|problema|no me gusta|odio', 'tráfico|atasco|contaminación|ruido|alquiler|estrés|delincuencia|caro|cara |gente|multitud'],
      ex: ['Lo malo es que hay mucho tráfico y mucha contaminación.', 'El problema es que el alquiler es carísimo y hay demasiado ruido por la noche.'] },
    { q: 'Si fueras alcalde de tu ciudad, ¿qué cambiarías?', s: 'Si fuera… + condicional',
      k: ['si fuera|si yo fuera', 'cambiaría|haría|pondría|construiría|quitaría|prohibiría|crearía|bajaría|habría|abriría'],
      ex: ['Si fuera alcalde, pondría más carriles bici y quitaría los coches del centro.', 'Si yo fuera alcalde, bajaría el precio del alquiler y crearía más espacios verdes.'] },
    { q: '¿Prefieres vivir en el centro o en las afueras? ¿Por qué?', s: 'Prefiero… porque…',
      k: ['prefiero|preferiría|me gustaría', 'porque|ya que|como ', 'centro|afueras|barrio|campo|pueblo'],
      ex: ['Prefiero vivir en el centro porque puedo ir andando a todas partes.', 'Me gustaría vivir en las afueras, ya que hay menos ruido y más espacios verdes.'] },
    { q: 'Compara San Sebastián con tu ciudad.', s: 'más… que / menos… que / tan… como',
      k: ['más |menos |tan |mejor que|peor que|mayor que|menor que', 'san sebastián|donostia'],
      ex: ['San Sebastián es más pequeña que mi ciudad, pero es mucho más bonita.', 'En Donostia el alquiler es tan caro como en Londres, pero hay menos tráfico.'] }
  ],
  casa: [
    { q: 'Llamas por un anuncio de un piso. ¿Qué preguntas?', s: '¿Está amueblado? ¿Cuánto es…?',
      k: ['cuánto|está |tiene|hay |incluye', 'amueblado|fianza|facturas|alquiler|calefacción|ascensor|habitaciones|contrato|lavadora'],
      ex: ['Hola, llamo por el piso. ¿Está amueblado? ¿Las facturas están incluidas?', '¿Cuánto es la fianza? ¿Y el piso tiene calefacción y ascensor?'] },
    { q: 'Describe tu piso ideal.', s: 'Busco un piso que + subjuntivo',
      k: ['que tenga|que esté|que sea|que haya|que dé', 'salón|cocina|dormitorio|baño|terraza|ascensor|luz|ventana|calefacción|lavadora|vistas|centro|playa'],
      ex: ['Busco un piso que tenga mucha luz y que esté cerca de la playa.', 'Quiero un piso que sea tranquilo, con una cocina grande y un salón con vistas.'] },
    { q: 'El casero no te devuelve la fianza. ¿Qué le dices?', s: 'Quiero que + subjuntivo',
      k: ['quiero que|necesito que|exijo que|le pido que|te pido que|es necesario que', 'devuelva|devuelvas|pague|pagues|ingrese|ingreses'],
      ex: ['Quiero que me devuelva la fianza esta semana. El piso está perfecto.', 'Le pido que me pague la fianza o tendré que hablar con un abogado.'] },
    { q: 'Cuenta tu peor experiencia con un compañero de piso.', s: 'Imperfecto (cómo era) + indefinido (qué pasó)',
      k: ['tenía|era |estaba|vivía|había|nunca|siempre', 'un día|una vez|al final|entonces|decidí|me mudé|se fue|se mudó|discutimos|hablé'],
      ex: ['Mi compañero era muy vago y nunca limpiaba la cocina. Un día hablé con él, pero al final me mudé.', 'Vivía con una chica que siempre ponía la música alta. Entonces decidí buscar otro piso.'] },
    { q: '¿Qué habías hecho ya antes de mudarte a España?', s: 'Pluscuamperfecto: ya había…',
      k: [['había + participio', PLUS_RX]],
      ex: ['Antes de mudarme ya había estudiado español dos años y había visitado San Sebastián.', 'Ya había buscado piso por internet, pero no había firmado ningún contrato.'] }
  ],
  viajes: [
    { q: 'Cuéntame tu último viaje: ¿adónde fuiste y qué hiciste?', s: 'Pretérito indefinido',
      k: ['fui |fuimos|estuve|estuvimos|viajé|viajamos', 'visité|visitamos|vi |vimos|comí|comimos|hice|hicimos|conocí|fue |probé|probamos'],
      ex: ['El verano pasado fui a Lisboa con mi novia. Visitamos el centro y comimos mucho pescado.', 'Estuve en Bilbao el fin de semana. Vi el Guggenheim y probé muchos pintxos.'] },
    { q: 'Estás en la estación. Compra un billete.', s: 'Quería… / ¿A qué hora sale…?',
      k: ['quería|quisiera|me da|me pone|necesito', 'billete|ida y vuelta|de ida', 'a qué hora|sale|andén|cuánto'],
      ex: ['Hola, quería un billete de ida y vuelta para Bilbao. ¿A qué hora sale el próximo tren?', 'Buenos días, ¿me da un billete de ida para Madrid? ¿Cuánto cuesta?'] },
    { q: 'Tu vuelo tiene un retraso de cinco horas. ¿Qué le dices a la compañía?', s: 'Es increíble que + subjuntivo / Quiero que…',
      k: ['es increíble que|no puede ser que|me parece fatal que|es una vergüenza que|no me puedo creer que|quiero que|exijo que', 'tengamos|haya|salga|sea |devuelvan|den |paguen|esperemos|nos den'],
      ex: ['¡Es increíble que tengamos que esperar cinco horas! Quiero que me devuelvan el dinero.', 'Me parece fatal que no haya información. Exijo que nos den algo de comer.'] },
    { q: 'Si pudieras viajar a cualquier sitio mañana, ¿adónde irías?', s: 'Si pudiera… + condicional',
      k: ['si pudiera', 'iría|viajaría|visitaría|haría|me quedaría|vería|comería'],
      ex: ['Si pudiera, iría a Japón y visitaría Kioto.', 'Si pudiera viajar mañana, me quedaría una semana en las islas Canarias.'] },
    { q: 'Recomienda a un amigo un sitio del País Vasco.', s: 'Te recomiendo que + subjuntivo / Tienes que…',
      k: ['te recomiendo|te aconsejo|tienes que|deberías|no te pierdas', 'vayas|visites|pruebes|veas|subas|comas|ir |visitar|probar|ver |subir'],
      ex: ['Te recomiendo que vayas a Hondarribia y que pruebes los pintxos.', 'Tienes que subir al monte Igueldo: las vistas son increíbles.'] }
  ],
  trabajo: [
    { q: 'Estás en una entrevista de trabajo. Habla de tu experiencia.', s: 'He trabajado… / Trabajé… / Llevo…',
      k: ['he trabajado|trabajé|he sido|fui |llevo|he estado|estuve', 'empresa|puesto|equipo|proyecto|años|experiencia|jefe|clientes'],
      ex: ['He trabajado cinco años en una empresa de tecnología, en un equipo de diez personas.', 'Llevo tres años en este puesto y antes trabajé con clientes internacionales.'] },
    { q: '¿Qué has hecho esta semana en el trabajo?', s: 'Pretérito perfecto (esta semana / hoy)',
      k: [['he + participio', PERF_RX], 'reunión|reuniones|proyecto|informe|correos|clientes|jefe|compañeros|oficina|trabajo'],
      ex: ['Esta semana he tenido muchas reuniones y he terminado un informe para mi jefe.', 'He teletrabajado dos días y he escrito muchos correos a los clientes.'] },
    { q: 'Tu jefe te pide trabajar este sábado. Di que no, con educación.', s: 'Lo siento, pero… / Me encantaría, pero…',
      k: ['lo siento|perdona|perdone|me encantaría|me gustaría', 'pero', 'no puedo|tengo |no voy a poder|imposible'],
      ex: ['Lo siento mucho, pero este sábado no puedo: tengo una boda.', 'Me encantaría ayudar, pero no voy a poder. ¿Lo podemos hacer el lunes?'] },
    { q: '¿Prefieres teletrabajar o ir a la oficina? ¿Por qué?', s: 'Prefiero… porque…',
      k: ['prefiero|me gusta más|me gustaría', 'teletrabaj|oficina|en casa', 'porque|ya que|como '],
      ex: ['Prefiero teletrabajar porque no pierdo tiempo en el autobús.', 'Me gusta más ir a la oficina, ya que puedo hablar con mis compañeros.'] },
    { q: '¿Cómo será tu vida laboral dentro de diez años?', s: 'Futuro: trabajaré, tendré, seré…',
      k: ['trabajaré|tendré|seré|estaré|viviré|ganaré|haré|podré|me jubilaré|habré|dirigiré'],
      ex: ['Dentro de diez años seré autónomo y trabajaré desde casa.', 'Tendré un puesto más alto, ganaré más y podré viajar con el trabajo.'] }
  ],
  emociones: [
    { q: '¿Qué te pone de buen humor? ¿Y qué te pone nervioso?', s: 'Me pone… + cuando…',
      k: ['me pone|me ponen|me alegra|me encanta|me hace feliz', 'nervios|de buen humor|de mal humor|triste|content|feliz'],
      ex: ['Me pone de buen humor cuando hace sol y puedo ir a la playa.', 'Me ponen nervioso los exámenes y la gente que llega tarde.'] },
    { q: '¿Qué te molesta de otras personas?', s: 'Me molesta que + subjuntivo',
      k: ['me molesta que|me fastidia que|odio que|no soporto que|me pone de los nervios que|me pone nervioso que', 'lleguen|hablen|hagan|sean|digan|miren|usen|pongan|griten|escuchen|interrumpan|llegue|hable|haga|sea |diga|mire|use |ponga'],
      ex: ['Me molesta que la gente llegue tarde y no diga nada.', 'No soporto que hablen por el móvil en el autobús.'] },
    { q: 'Describe el carácter de tu mejor amigo o amiga.', s: 'Es… / Es un poco… / Suele…',
      k: ['es |es muy|es bastante|es un poco', 'simpátic|gracios|tímid|cabezota|vag|generos|amable|divertid|abiert|tranquil|alegre|sincer|inteligente|paciente'],
      ex: ['Mi mejor amigo es muy gracioso, pero es un poco cabezota.', 'Mi amiga es bastante tímida al principio, pero es muy generosa y divertida.'] },
    { q: '¿Qué echas de menos de tu país?', s: 'Echo de menos + nombre / infinitivo',
      k: ['echo de menos|extraño|añoro', 'familia|amigos|comida|padres|cerveza|pub|lluvia|casa|tiempo|té |hablar|ver '],
      ex: ['Echo de menos a mi familia y a mis amigos, y a veces la comida de casa.', 'Extraño los pubs ingleses, pero no echo de menos la lluvia.'] },
    { q: 'Cuéntame un momento en que estuviste muy orgulloso o muy agobiado.', s: 'Me sentí… / Estaba… cuando…',
      k: ['estuve|me sentí|estaba|me puse', 'orgullos|agobiad|nervios|content|emocionad|preocupad', 'cuando|porque'],
      ex: ['Me sentí muy orgulloso cuando aprobé el examen de español.', 'Estaba muy agobiado porque tenía que mudarme y trabajar a la vez.'] }
  ],
  comida: [
    { q: 'Estás en un restaurante. Pide el menú del día.', s: 'De primero… de segundo… / Para mí…',
      k: ['de primero|para mí|me pone|quiero|quería|voy a tomar|tomaré', 'de segundo|de postre|para beber|y de '],
      ex: ['Para mí, de primero la ensalada y de segundo la merluza, por favor.', 'Quería el menú del día: de primero sopa, de segundo bacalao y de postre flan.'] },
    { q: 'La comida está fría y tarda mucho. ¿Qué le dices al camarero?', s: 'Perdone… / ¿Podría…?',
      k: ['perdone|disculpe|oiga|perdona', 'podría|puede|le importaría|sería posible', 'fría|frío|tarda|esperando|cambiar|calentar'],
      ex: ['Perdone, la sopa está fría. ¿Podría calentarla, por favor?', 'Disculpe, llevamos media hora esperando. ¿Sería posible traer los platos ya?'] },
    { q: '¿Cuál es tu plato favorito y cómo se prepara?', s: 'Se + verbo (se corta, se fríe…)',
      k: ['se corta|se cortan|se fríe|se fríen|se pone|se ponen|se echa|se echan|se mezcla|se hace|se cuece|se añade|se bate|se calienta|se sirve|se pela|se pelan', 'primero|después|luego|al final|entonces'],
      ex: ['Mi plato favorito es la tortilla de patatas. Primero se pelan las patatas y luego se fríen.', 'Primero se calienta el aceite, después se echa el bacalao y al final se sirve con pimientos.'] },
    { q: 'Vas a una sidrería este fin de semana. ¿Qué pedirás?', s: 'Futuro: pediré, comeré, beberé',
      k: ['pediré|pediremos|comeré|comeremos|probaré|beberemos|beberé|tomaré|tomaremos|vamos a pedir|voy a pedir', 'sidra|tortilla|bacalao|chuleta|txuleta|queso|nueces|membrillo|carne'],
      ex: ['Pediremos el menú de sidrería: tortilla de bacalao, chuleta y queso con nueces.', 'Beberé mucha sidra del txotx y probaré la chuleta.'] },
    { q: 'Un amigo extranjero viene a cenar a San Sebastián. ¿Qué le recomiendas?', s: 'Te recomiendo que + subjuntivo',
      k: ['recomiendo que|aconsejo que|sugiero que|es mejor que', 'pruebes|pidas|vayas|reserves|comas|tomes|dejes'],
      ex: ['Te recomiendo que vayas a la Parte Vieja y que pruebes los pintxos.', 'Es mejor que reserves mesa antes y que pidas merluza o txakoli.'] }
  ]
};
