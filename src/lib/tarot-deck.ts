/** Tarot del Aprendiz · 78 arcanos. Textos adaptados para este piloto,
 * no reproducción íntegra de la guía oficial de Toni Real.
 */
const MAJOR_ARCANA = [
  {
    "id": 0,
    "numeral": "0",
    "name": "El Loco",
    "symbol": "✧",
    "keyword": "Apertura",
    "meaning": "Comienzo, curiosidad, libertad; explorar sin tener todas las respuestas.",
    "question": "¿Qué posibilidad explorarías si no necesitaras tenerlo todo resuelto?"
  },
  {
    "id": 1,
    "numeral": "I",
    "name": "El Mago",
    "symbol": "✦",
    "keyword": "Recursos",
    "meaning": "Capacidad de actuar con lo que ya tienes; intención y atención.",
    "question": "¿Qué habilidad o recurso tienes disponible y aún no aprovechas?"
  },
  {
    "id": 2,
    "numeral": "II",
    "name": "La Sacerdotisa",
    "symbol": "☾",
    "keyword": "Escucha",
    "meaning": "Pausa, discernimiento y atención a lo que todavía no está claro.",
    "question": "¿Qué descubres cuando dejas de buscar una respuesta durante un momento?"
  },
  {
    "id": 3,
    "numeral": "III",
    "name": "La Emperatriz",
    "symbol": "❋",
    "keyword": "Cuidado",
    "meaning": "Creatividad, crecimiento y atención a lo que merece ser cultivado.",
    "question": "¿Qué idea, vínculo o hábito necesita cuidado y espacio para crecer?"
  },
  {
    "id": 4,
    "numeral": "IV",
    "name": "El Emperador",
    "symbol": "⬡",
    "keyword": "Estructura",
    "meaning": "Límites, organización y responsabilidad; distinguir control de sostén.",
    "question": "¿Qué límite o estructura te permitiría actuar con más tranquilidad?"
  },
  {
    "id": 5,
    "numeral": "V",
    "name": "El Sumo Sacerdote",
    "symbol": "⚜",
    "keyword": "Aprendizaje",
    "meaning": "Tradición, valores y enseñanzas que pueden revisarse con criterio propio.",
    "question": "¿Qué creencia has heredado y qué parte elegirías conservar de forma consciente?"
  },
  {
    "id": 6,
    "numeral": "VI",
    "name": "Los Enamorados",
    "symbol": "♡",
    "keyword": "Elección",
    "meaning": "Valores, vínculos y decisiones coherentes; no revela lo que siente otra persona.",
    "question": "¿Qué elección estaría más alineada con tus valores y tus necesidades?"
  },
  {
    "id": 7,
    "numeral": "VII",
    "name": "El Carro",
    "symbol": "⟁",
    "keyword": "Dirección",
    "meaning": "Iniciativa y perseverancia; reconocer hacia dónde quieres ir.",
    "question": "¿Qué pequeño paso depende de ti y te ayudaría a avanzar?"
  },
  {
    "id": 8,
    "numeral": "VIII",
    "name": "La Fuerza",
    "symbol": "∞",
    "keyword": "Serenidad",
    "meaning": "Paciencia, coraje y amabilidad ante las propias reacciones.",
    "question": "¿Cómo podrías responder con firmeza sin luchar contra lo que sientes?"
  },
  {
    "id": 9,
    "numeral": "IX",
    "name": "El Ermitaño",
    "symbol": "◇",
    "keyword": "Claridad",
    "meaning": "Recogimiento, pausa y búsqueda de una perspectiva propia.",
    "question": "¿Qué necesitas escuchar de ti sin el ruido de opiniones externas?"
  },
  {
    "id": 10,
    "numeral": "X",
    "name": "La Rueda de la Fortuna",
    "symbol": "◎",
    "keyword": "Cambio",
    "meaning": "Ciclos, circunstancias cambiantes y capacidad de adaptación.",
    "question": "¿Qué está en tus manos y qué podrías aceptar que no controlas?"
  },
  {
    "id": 11,
    "numeral": "XI",
    "name": "La Justicia",
    "symbol": "⚖",
    "keyword": "Equilibrio",
    "meaning": "Discernimiento, consecuencias y atención a los hechos sin autoengaño.",
    "question": "¿Qué hechos necesitas revisar para decidir con más claridad?"
  },
  {
    "id": 12,
    "numeral": "XII",
    "name": "El Colgado",
    "symbol": "⌑",
    "keyword": "Perspectiva",
    "meaning": "Pausa voluntaria y posibilidad de mirar desde otro ángulo.",
    "question": "¿Qué cambiaría si suspendieras tu conclusión y miraras desde otra perspectiva?"
  },
  {
    "id": 13,
    "numeral": "XIII",
    "name": "La Muerte",
    "symbol": "✢",
    "keyword": "Transformación",
    "meaning": "Cierre simbólico de etapas y apertura a otras; no anuncia una muerte real.",
    "question": "¿Qué hábito o expectativa ya no te resulta útil y podrías dejar atrás?"
  },
  {
    "id": 14,
    "numeral": "XIV",
    "name": "La Templanza",
    "symbol": "≋",
    "keyword": "Integración",
    "meaning": "Ritmo, moderación y encuentro entre necesidades diferentes.",
    "question": "¿Qué equilibrio entre dos necesidades te ayudaría a cuidarte mejor?"
  },
  {
    "id": 15,
    "numeral": "XV",
    "name": "El Diablo",
    "symbol": "♧",
    "keyword": "Libertad",
    "meaning": "Examinar apegos, automatismos y aquello que reduce tu capacidad de elegir.",
    "question": "¿Qué costumbre te condiciona y qué margen de libertad puedes recuperar?"
  },
  {
    "id": 16,
    "numeral": "XVI",
    "name": "La Torre",
    "symbol": "ϟ",
    "keyword": "Revisión",
    "meaning": "Cuestionar estructuras frágiles y reconocer qué merece actualizarse.",
    "question": "¿Qué supuesto que dabas por seguro conviene revisar con hechos?"
  },
  {
    "id": 17,
    "numeral": "XVII",
    "name": "La Estrella",
    "symbol": "✶",
    "keyword": "Confianza",
    "meaning": "Esperanza, autenticidad y atención a aquello que da sentido.",
    "question": "¿Qué pequeña acción te acercaría a aquello que te inspira?"
  },
  {
    "id": 18,
    "numeral": "XVIII",
    "name": "La Luna",
    "symbol": "☽",
    "keyword": "Incertidumbre",
    "meaning": "Ambigüedad, emociones e intuición; distinguir percepciones de hechos.",
    "question": "¿Qué parte de lo que imaginas puedes contrastar antes de sacar conclusiones?"
  },
  {
    "id": 19,
    "numeral": "XIX",
    "name": "El Sol",
    "symbol": "☼",
    "keyword": "Vitalidad",
    "meaning": "Claridad, conexión y reconocimiento de los aspectos que nutren la vida.",
    "question": "¿Qué disfrute o relación sana podrías reconocer y cuidar hoy?"
  },
  {
    "id": 20,
    "numeral": "XX",
    "name": "El Juicio",
    "symbol": "↟",
    "keyword": "Renovación",
    "meaning": "Revisión de experiencias y elección de una respuesta más consciente.",
    "question": "¿Qué aprendizaje de una etapa anterior quieres aplicar ahora?"
  },
  {
    "id": 21,
    "numeral": "XXI",
    "name": "El Mundo",
    "symbol": "⊙",
    "keyword": "Integridad",
    "meaning": "Culminación, integración y reconocimiento del camino recorrido.",
    "question": "¿Qué experiencia merece ser reconocida antes de iniciar una nueva etapa?"
  }
] as const;

const MINOR_ARCANA = [
  {
    "id": 22,
    "numeral": "1",
    "name": "As de Bastos",
    "symbol": "✦",
    "keyword": "Impulso",
    "meaning": "Una iniciativa o deseo que pide una forma concreta.",
    "trend": "puede tomar fuerza una idea nueva si encuentra un primer gesto",
    "question": "¿Qué te entusiasma lo suficiente para probarlo?"
  },
  {
    "id": 23,
    "numeral": "2",
    "name": "Dos de Bastos",
    "symbol": "✦",
    "keyword": "Planificación",
    "meaning": "Elegir un horizonte y medir lo que tienes a mano.",
    "trend": "puede aparecer una alternativa que te saque de lo habitual",
    "question": "¿Qué opción merece una exploración sin comprometerte todavía?"
  },
  {
    "id": 24,
    "numeral": "3",
    "name": "Tres de Bastos",
    "symbol": "✦",
    "keyword": "Expansión",
    "meaning": "Mirar más lejos tras haber iniciado un proceso.",
    "trend": "pueden abrirse conversaciones o colaboraciones al compartir lo que ya haces",
    "question": "¿Qué has iniciado que necesita ahora visibilidad?"
  },
  {
    "id": 25,
    "numeral": "4",
    "name": "Cuatro de Bastos",
    "symbol": "✦",
    "keyword": "Celebración",
    "meaning": "Reconocer los cimientos, los vínculos y lo construido.",
    "trend": "puede consolidarse un pequeño logro o un espacio de encuentro",
    "question": "¿Qué merece ser celebrado antes de seguir avanzando?"
  },
  {
    "id": 26,
    "numeral": "5",
    "name": "Cinco de Bastos",
    "symbol": "✦",
    "keyword": "Contraste",
    "meaning": "Ideas y voluntades diferentes que buscan espacio.",
    "trend": "pueden aparecer desacuerdos útiles si los conviertes en conversación",
    "question": "¿Qué diferencia puedes escuchar sin convertirla en lucha?"
  },
  {
    "id": 27,
    "numeral": "6",
    "name": "Seis de Bastos",
    "symbol": "✦",
    "keyword": "Reconocimiento",
    "meaning": "Dar valor al esfuerzo y permitir que otros lo vean.",
    "trend": "puede llegar una señal de reconocimiento si haces visible tu aportación",
    "question": "¿Qué logro reconoces aunque nadie lo aplauda?"
  },
  {
    "id": 28,
    "numeral": "7",
    "name": "Siete de Bastos",
    "symbol": "✦",
    "keyword": "Firmeza",
    "meaning": "Defender un límite sin convertirlo en una batalla permanente.",
    "trend": "puede ponerse a prueba tu capacidad de mantener una decisión",
    "question": "¿Qué límite sí merece el esfuerzo de sostenerlo?"
  },
  {
    "id": 29,
    "numeral": "8",
    "name": "Ocho de Bastos",
    "symbol": "✦",
    "keyword": "Movimiento",
    "meaning": "Información, mensajes y asuntos que ganan velocidad.",
    "trend": "pueden acelerarse conversaciones que estaban pendientes",
    "question": "¿Qué respuesta necesita claridad antes que rapidez?"
  },
  {
    "id": 30,
    "numeral": "9",
    "name": "Nueve de Bastos",
    "symbol": "✦",
    "keyword": "Resistencia",
    "meaning": "Cuidar la energía después de un esfuerzo prolongado.",
    "trend": "puede surgir un último reto antes de cerrar una etapa",
    "question": "¿Qué diferencia hay entre perseverar y agotarte?"
  },
  {
    "id": 31,
    "numeral": "10",
    "name": "Diez de Bastos",
    "symbol": "✦",
    "keyword": "Carga",
    "meaning": "Responsabilidades acumuladas y necesidad de repartirlas.",
    "trend": "puede hacerse evidente qué tarea conviene delegar o simplificar",
    "question": "¿Qué estás sosteniendo que no necesita depender solo de ti?"
  },
  {
    "id": 32,
    "numeral": "Sota",
    "name": "Sota de Bastos",
    "symbol": "✦",
    "keyword": "Curiosidad",
    "meaning": "Explorar un deseo sin exigirte dominarlo.",
    "trend": "puede despertar interés una propuesta o aprendizaje nuevo",
    "question": "¿Qué te darías permiso para probar por curiosidad?"
  },
  {
    "id": 33,
    "numeral": "Caballero",
    "name": "Caballero de Bastos",
    "symbol": "✦",
    "keyword": "Audacia",
    "meaning": "Movimiento y pasión que necesitan dirección.",
    "trend": "puede llegar una ocasión para actuar con iniciativa, sin precipitarte",
    "question": "¿Qué impulso merece comprobarse antes de actuar?"
  },
  {
    "id": 34,
    "numeral": "Reina",
    "name": "Reina de Bastos",
    "symbol": "✦",
    "keyword": "Magnetismo",
    "meaning": "Confianza creativa, presencia y autonomía.",
    "trend": "puede aumentar tu capacidad de conectar si expresas lo que te importa",
    "question": "¿Dónde podrías mostrarte con más naturalidad?"
  },
  {
    "id": 35,
    "numeral": "Rey",
    "name": "Rey de Bastos",
    "symbol": "✦",
    "keyword": "Visión",
    "meaning": "Liderazgo que inspira y convierte intención en propósito.",
    "trend": "puede madurar una iniciativa que necesita orientación y constancia",
    "question": "¿Cómo acompañarías a otros sin imponerles tu visión?"
  },
  {
    "id": 36,
    "numeral": "1",
    "name": "As de Copas",
    "symbol": "♡",
    "keyword": "Apertura emocional",
    "meaning": "Espacio para sentir, compartir y recibir.",
    "trend": "puede surgir una ocasión para expresar afecto o renovar una conexión",
    "question": "¿Qué emoción quieres acoger sin exigirle un resultado?"
  },
  {
    "id": 37,
    "numeral": "2",
    "name": "Dos de Copas",
    "symbol": "♡",
    "keyword": "Reciprocidad",
    "meaning": "Encuentro, intercambio y disposición a escucharse.",
    "trend": "puede abrirse una conversación donde ambas partes encuentren algo valioso",
    "question": "¿Qué señales reales de reciprocidad puedes observar?"
  },
  {
    "id": 38,
    "numeral": "3",
    "name": "Tres de Copas",
    "symbol": "♡",
    "keyword": "Comunidad",
    "meaning": "Alegría compartida, apoyo y vínculos elegidos.",
    "trend": "puede resultar nutritivo recuperar un encuentro o amistad",
    "question": "¿Con quién te sientes en libertad de ser tú?"
  },
  {
    "id": 39,
    "numeral": "4",
    "name": "Cuatro de Copas",
    "symbol": "♡",
    "keyword": "Pausa emocional",
    "meaning": "Reconocer el cansancio y lo que no estás viendo.",
    "trend": "una opción discreta puede hacerse visible cuando dejes de forzar una respuesta",
    "question": "¿Qué necesidad no estás escuchando mientras buscas otra cosa?"
  },
  {
    "id": 40,
    "numeral": "5",
    "name": "Cinco de Copas",
    "symbol": "♡",
    "keyword": "Duelo simbólico",
    "meaning": "Dar espacio a la decepción sin olvidar lo que permanece.",
    "trend": "puede abrirse una nueva posibilidad al reconocer lo que no salió como esperabas",
    "question": "¿Qué sigue disponible aunque algo haya cambiado?"
  },
  {
    "id": 41,
    "numeral": "6",
    "name": "Seis de Copas",
    "symbol": "♡",
    "keyword": "Recuerdos",
    "meaning": "La memoria como fuente de ternura y aprendizaje.",
    "trend": "puede reaparecer un tema del pasado para mirarlo desde otra perspectiva",
    "question": "¿Qué recuerdas hoy de forma diferente a entonces?"
  },
  {
    "id": 42,
    "numeral": "7",
    "name": "Siete de Copas",
    "symbol": "♡",
    "keyword": "Imaginación",
    "meaning": "Posibilidades atractivas que requieren discernimiento.",
    "trend": "pueden multiplicarse las alternativas y pedirte distinguir ilusión de evidencia",
    "question": "¿Qué opción puedes contrastar antes de dedicarle energía?"
  },
  {
    "id": 43,
    "numeral": "8",
    "name": "Ocho de Copas",
    "symbol": "♡",
    "keyword": "Desapego",
    "meaning": "Alejarse de aquello que ya no resulta nutritivo.",
    "trend": "puede aclararse qué compromiso has mantenido por inercia",
    "question": "¿Qué deseo es tuyo y cuál estás sosteniendo por costumbre?"
  },
  {
    "id": 44,
    "numeral": "9",
    "name": "Nueve de Copas",
    "symbol": "♡",
    "keyword": "Satisfacción",
    "meaning": "Reconocer el bienestar sin convertirlo en obligación.",
    "trend": "puede aparecer un momento de disfrute al valorar lo que ya existe",
    "question": "¿Qué agradecerías sin necesitar que dure para siempre?"
  },
  {
    "id": 45,
    "numeral": "10",
    "name": "Diez de Copas",
    "symbol": "♡",
    "keyword": "Armonía",
    "meaning": "Sentido de pertenencia, intimidad y bienestar compartido.",
    "trend": "puede crecer una sensación de hogar si hay espacio para el diálogo",
    "question": "¿Qué significa para ti sentirte en casa con otras personas?"
  },
  {
    "id": 46,
    "numeral": "Sota",
    "name": "Sota de Copas",
    "symbol": "♡",
    "keyword": "Sensibilidad",
    "meaning": "Una emoción, idea creativa o mensaje que empieza a tomar forma.",
    "trend": "puede aparecer una ocasión sencilla de expresar algo sincero",
    "question": "¿Qué puedes expresar sin esperar aprobación?"
  },
  {
    "id": 47,
    "numeral": "Caballero",
    "name": "Caballero de Copas",
    "symbol": "♡",
    "keyword": "Romance simbólico",
    "meaning": "Acercarse a un ideal afectivo con sensibilidad y realidad.",
    "trend": "puede abrirse una invitación a conversar o crear, si hay reciprocidad",
    "question": "¿Qué estás idealizando y qué puedes observar concretamente?"
  },
  {
    "id": 48,
    "numeral": "Reina",
    "name": "Reina de Copas",
    "symbol": "♡",
    "keyword": "Empatía",
    "meaning": "Acoger sentimientos sin absorber los de otros.",
    "trend": "puede ganar profundidad una conversación al escuchar sin juzgar",
    "question": "¿Cómo cuidar tus límites mientras escuchas?"
  },
  {
    "id": 49,
    "numeral": "Rey",
    "name": "Rey de Copas",
    "symbol": "♡",
    "keyword": "Madurez emocional",
    "meaning": "Sentir profundamente y responder con serenidad.",
    "trend": "puede resolverse una tensión de modo más calmado si reconoces tu emoción",
    "question": "¿Qué respuesta sería coherente sin negar lo que sientes?"
  },
  {
    "id": 50,
    "numeral": "1",
    "name": "As de Espadas",
    "symbol": "◇",
    "keyword": "Claridad mental",
    "meaning": "Una idea, conversación o decisión que pide precisión.",
    "trend": "puede aparecer información que te permita formular mejor una pregunta",
    "question": "¿Qué hecho conviene separar de una interpretación?"
  },
  {
    "id": 51,
    "numeral": "2",
    "name": "Dos de Espadas",
    "symbol": "◇",
    "keyword": "Discernimiento",
    "meaning": "Detener una decisión apresurada y reconocer alternativas.",
    "trend": "puede hacerse evidente qué información falta para escoger",
    "question": "¿Qué puedes preguntar en vez de adivinar?"
  },
  {
    "id": 52,
    "numeral": "3",
    "name": "Tres de Espadas",
    "symbol": "◇",
    "keyword": "Desilusión",
    "meaning": "Reconocer una verdad incómoda y cuidar el dolor sin sentenciar.",
    "trend": "puede aclararse una tensión que conviene nombrar con delicadeza",
    "question": "¿Qué necesitas reconocer sin culparte?"
  },
  {
    "id": 53,
    "numeral": "4",
    "name": "Cuatro de Espadas",
    "symbol": "◇",
    "keyword": "Descanso",
    "meaning": "Pausa consciente y recuperación del ritmo.",
    "trend": "puede resultar útil posponer una respuesta hasta tener claridad",
    "question": "¿Qué haría posible una pausa real?"
  },
  {
    "id": 54,
    "numeral": "5",
    "name": "Cinco de Espadas",
    "symbol": "◇",
    "keyword": "Conflicto",
    "meaning": "Diferenciar tener razón de preservar un vínculo.",
    "trend": "puede surgir un desacuerdo en el que convenga elegir qué merece discusión",
    "question": "¿Qué quieres proteger además de tu argumento?"
  },
  {
    "id": 55,
    "numeral": "6",
    "name": "Seis de Espadas",
    "symbol": "◇",
    "keyword": "Transición",
    "meaning": "Moverse hacia un modo más habitable de afrontar algo.",
    "trend": "puede empezar a aflojar una tensión al cambiar de perspectiva",
    "question": "¿Qué te ayudaría a atravesar este cambio?"
  },
  {
    "id": 56,
    "numeral": "7",
    "name": "Siete de Espadas",
    "symbol": "◇",
    "keyword": "Estrategia",
    "meaning": "Elegir con cuidado qué compartes y cómo actúas.",
    "trend": "puede ser necesario revisar supuestos y aclarar acuerdos antes de avanzar",
    "question": "¿Qué estás dando por hecho sin comprobar?"
  },
  {
    "id": 57,
    "numeral": "8",
    "name": "Ocho de Espadas",
    "symbol": "◇",
    "keyword": "Limitaciones",
    "meaning": "Mirar las barreras percibidas y las alternativas comprobables.",
    "trend": "puede aparecer una salida pequeña que antes parecía fuera de alcance",
    "question": "¿Qué restricción es real y cuál puedes cuestionar?"
  },
  {
    "id": 58,
    "numeral": "9",
    "name": "Nueve de Espadas",
    "symbol": "◇",
    "keyword": "Preocupación",
    "meaning": "Observar el ruido mental sin convertirlo en hechos.",
    "trend": "puede disminuir la incertidumbre si concretas qué puedes verificar",
    "question": "¿Qué preocupación puedes transformar en una pregunta concreta?"
  },
  {
    "id": 59,
    "numeral": "10",
    "name": "Diez de Espadas",
    "symbol": "◇",
    "keyword": "Final simbólico",
    "meaning": "Reconocer un cierre y la posibilidad de empezar con otro enfoque.",
    "trend": "puede quedar claro qué situación ya no merece repetirse",
    "question": "¿Qué aprendizaje te llevas sin juzgar tu pasado?"
  },
  {
    "id": 60,
    "numeral": "Sota",
    "name": "Sota de Espadas",
    "symbol": "◇",
    "keyword": "Investigación",
    "meaning": "Curiosidad mental y capacidad de formular preguntas.",
    "trend": "puede aparecer información relevante al contrastar fuentes",
    "question": "¿Qué te interesa descubrir antes de concluir?"
  },
  {
    "id": 61,
    "numeral": "Caballero",
    "name": "Caballero de Espadas",
    "symbol": "◇",
    "keyword": "Determinación",
    "meaning": "Actuar con rapidez sin perder escucha ni precisión.",
    "trend": "puede acelerarse una decisión si aclaras objetivos y límites",
    "question": "¿Qué puedes revisar antes de responder por impulso?"
  },
  {
    "id": 62,
    "numeral": "Reina",
    "name": "Reina de Espadas",
    "symbol": "◇",
    "keyword": "Independencia mental",
    "meaning": "Honestidad, límites y mirada libre de idealizaciones.",
    "trend": "puede ser necesario expresar una posición con claridad y respeto",
    "question": "¿Qué verdad propia puedes comunicar sin atacar?"
  },
  {
    "id": 63,
    "numeral": "Rey",
    "name": "Rey de Espadas",
    "symbol": "◇",
    "keyword": "Criterio",
    "meaning": "Ordenar información y tomar decisiones razonadas.",
    "trend": "puede aclararse un acuerdo al distinguir hechos, opciones y consecuencias",
    "question": "¿Qué criterio quieres utilizar para decidir?"
  },
  {
    "id": 64,
    "numeral": "1",
    "name": "As de Oros",
    "symbol": "◎",
    "keyword": "Semilla material",
    "meaning": "Recursos concretos y comienzos que necesitan cuidado.",
    "trend": "puede aparecer una oportunidad práctica que convenga evaluar con datos",
    "question": "¿Qué recurso disponible puedes utilizar con prudencia?"
  },
  {
    "id": 65,
    "numeral": "2",
    "name": "Dos de Oros",
    "symbol": "◎",
    "keyword": "Equilibrio",
    "meaning": "Alternar tareas y ajustar prioridades sin exigir perfección.",
    "trend": "puede ser necesario reorganizar compromisos para recuperar margen",
    "question": "¿Qué prioridad podrías mover para ganar tiempo?"
  },
  {
    "id": 66,
    "numeral": "3",
    "name": "Tres de Oros",
    "symbol": "◎",
    "keyword": "Colaboración",
    "meaning": "Trabajo compartido, aprendizaje y aportaciones complementarias.",
    "trend": "puede abrirse un proyecto si cada persona entiende su contribución",
    "question": "¿Qué capacidad tuya complementa una necesidad comprobada?"
  },
  {
    "id": 67,
    "numeral": "4",
    "name": "Cuatro de Oros",
    "symbol": "◎",
    "keyword": "Conservación",
    "meaning": "Seguridad y relación con aquello que deseas preservar.",
    "trend": "puede ser útil revisar qué límites protegen y cuáles restringen",
    "question": "¿Qué necesitas conservar y qué puedes compartir con confianza?"
  },
  {
    "id": 68,
    "numeral": "5",
    "name": "Cinco de Oros",
    "symbol": "◎",
    "keyword": "Apoyo",
    "meaning": "Reconocer dificultades materiales sin confundirlas con identidad.",
    "trend": "puede hacerse visible una ayuda o recurso al expresar una necesidad",
    "question": "¿Qué apoyo concreto podrías explorar?"
  },
  {
    "id": 69,
    "numeral": "6",
    "name": "Seis de Oros",
    "symbol": "◎",
    "keyword": "Intercambio",
    "meaning": "Reciprocidad, generosidad y acuerdos equilibrados.",
    "trend": "puede surgir una oportunidad de intercambio que merezca un acuerdo claro",
    "question": "¿Qué sería justo para ambas partes?"
  },
  {
    "id": 70,
    "numeral": "7",
    "name": "Siete de Oros",
    "symbol": "◎",
    "keyword": "Paciencia",
    "meaning": "Valorar frutos de un proceso sin exigir resultados inmediatos.",
    "trend": "puede ser momento de revisar avances antes de invertir más esfuerzo",
    "question": "¿Qué progreso observable reconoces?"
  },
  {
    "id": 71,
    "numeral": "8",
    "name": "Ocho de Oros",
    "symbol": "◎",
    "keyword": "Práctica",
    "meaning": "Aprendizaje, precisión y trabajo sostenido.",
    "trend": "puede mejorar una habilidad si reservas un espacio habitual para practicar",
    "question": "¿Qué destreza puedes fortalecer con un pequeño hábito?"
  },
  {
    "id": 72,
    "numeral": "9",
    "name": "Nueve de Oros",
    "symbol": "◎",
    "keyword": "Autonomía material",
    "meaning": "Reconocer recursos, esfuerzo y disfrute propio.",
    "trend": "puede crecer tu sensación de autonomía si valoras lo que ya sabes hacer",
    "question": "¿Qué te aporta independencia más allá de lo económico?"
  },
  {
    "id": 73,
    "numeral": "10",
    "name": "Diez de Oros",
    "symbol": "◎",
    "keyword": "Legado",
    "meaning": "Continuidad, comunidad y estructuras que perduran.",
    "trend": "puede consolidarse un proyecto si sus fundamentos son sostenibles",
    "question": "¿Qué quieres construir pensando también en quienes vienen después?"
  },
  {
    "id": 74,
    "numeral": "Sota",
    "name": "Sota de Oros",
    "symbol": "◎",
    "keyword": "Aprendizaje práctico",
    "meaning": "Curiosidad aplicada a una habilidad o idea tangible.",
    "trend": "puede aparecer una formación o propuesta concreta que merezca exploración",
    "question": "¿Qué podrías aprender haciendo?"
  },
  {
    "id": 75,
    "numeral": "Caballero",
    "name": "Caballero de Oros",
    "symbol": "◎",
    "keyword": "Constancia",
    "meaning": "Avance gradual, método y compromiso realista.",
    "trend": "puede tomar forma un resultado si mantienes un ritmo sostenible",
    "question": "¿Qué pequeño paso repetirías sin agotarte?"
  },
  {
    "id": 76,
    "numeral": "Reina",
    "name": "Reina de Oros",
    "symbol": "◎",
    "keyword": "Cuidado material",
    "meaning": "Atender recursos, cuerpo y entorno cotidiano.",
    "trend": "puede mejorar la organización de tu vida al cuidar lo esencial",
    "question": "¿Qué cuidado práctico te devolvería tranquilidad?"
  },
  {
    "id": 77,
    "numeral": "Rey",
    "name": "Rey de Oros",
    "symbol": "◎",
    "keyword": "Solidez",
    "meaning": "Responsabilidad, administración y creación de valor duradero.",
    "trend": "puede fortalecerse una colaboración si hay expectativas y recursos claros",
    "question": "¿Qué decisión favorece una base sostenible?"
  }
] as const;
const MAJOR_TRENDS = [
  "puede aparecer una oportunidad inesperada de explorar otro camino; conviene conservar un mínimo de planificación",
  "puede abrirse una conversación o proyecto al mostrar un recurso que ya tienes",
  "puede ganar sentido una pausa antes de que la información que falta se aclare",
  "puede crecer una idea creativa o un vínculo si recibe cuidado y tiempo",
  "puede consolidarse un acuerdo si sus responsabilidades y límites quedan claros",
  "puede surgir un aprendizaje, consejo o intercambio que te invite a revisar tus valores",
  "puede presentarse una decisión entre dos posibilidades que merecen honestidad",
  "puede avanzar una iniciativa si le das dirección concreta y constancia",
  "puede aflojar una tensión si respondes con serenidad y firmeza",
  "puede aparecer claridad después de un momento de silencio o distancia",
  "pueden cambiar circunstancias que dabas por habituales; mantén abiertas alternativas",
  "puede resultar necesario aclarar condiciones o revisar una decisión con hechos",
  "puede quedar en pausa algo que necesita otra mirada antes de avanzar",
  "puede cerrarse una etapa simbólica y aparecer espacio para una nueva forma de actuar",
  "puede abrirse un intercambio útil cuando dos ritmos o necesidades encuentren equilibrio",
  "puede hacerse evidente un apego o expectativa que limita tus opciones",
  "puede quedar cuestionado un supuesto y abrirse una alternativa más realista",
  "puede recuperar fuerza una intención que te inspira sin necesidad de forzar resultados",
  "puede aparecer ambigüedad y resultar necesario contrastar lo que imaginas",
  "puede llegar una ocasión de expresión clara, disfrute o reconocimiento",
  "puede reaparecer un asunto que te permita aplicar lo aprendido de otro modo",
  "puede concluir una fase y quedar espacio para integrar tus aprendizajes"
] as const;
export type Arcano = {id:number;numeral:string;name:string;symbol:string;keyword:string;meaning:string;question:string;trend:string};
export const ARCANA: Arcano[] = [...MAJOR_ARCANA.map((card,index)=>({...card,trend:MAJOR_TRENDS[index]})),...MINOR_ARCANA];
export type TarotMode = "random" | "conscious" | "physical";
export type TarotCount = 1 | 2 | 3;
export const TAROT_THEMES = [
  { id: "general", name: "Claridad personal", cue: "Observa qué necesitas comprender de ti y de tus circunstancias.", action: "Escribe un hecho, una posibilidad y algo que sí depende de ti." },
  { id: "work", name: "Trabajo y proyectos", cue: "Relaciona el símbolo con tareas, recursos o decisiones concretas, sin prometer resultados.", action: "Elige un paso de diez minutos que puedas realizar sin esperar garantías." },
  { id: "relationships", name: "Relaciones y comunicación", cue: "Explora tus propios límites, necesidades y posibilidades de diálogo; no supongas sentimientos ajenos.", action: "Formula una pregunta abierta que podrías hacer sin imponer una respuesta." },
  { id: "wellbeing", name: "Autocuidado y equilibrio", cue: "Atiende tu ritmo y tus hábitos cotidianos, sin interpretar síntomas ni reemplazar ayuda profesional.", action: "Reserva una pausa breve y anota qué necesitas observar o cuidar." },
  { id: "change", name: "Decisiones y cambios", cue: "Distingue lo que sabes, lo que supones y lo que puedes decidir ahora.", action: "Identifica una opción reversible y qué información necesitarías para valorar otras." },
] as const;
export type TarotTheme = (typeof TAROT_THEMES)[number]["id"];
export const SINGLE_POSITION = { label: "Un espejo para hoy", cue: "Explora qué aspecto de tu experiencia merece tu atención ahora." };
export const DOUBLE_POSITIONS = [
  {label:"1 · Situación actual",cue:"¿Qué refleja esta carta de lo que estás viviendo?"},
  {label:"2 · Tendencia posible",cue:"¿Qué posibilidad puedes observar sin darla por hecha?"},
] as const;
export const TRIPLE_POSITIONS = [
  { label: "1 · Observar", cue: "¿Dónde aparece este tema en lo que estás viviendo, y qué hechos lo muestran?" },
  { label: "2 · Comprender", cue: "¿Qué necesidad o posibilidad podrías explorar desde esta perspectiva?" },
  { label: "3 · Elegir", cue: "¿Qué acción pequeña, libre y reversible podrías considerar si tiene sentido para ti?" },
] as const;

export function drawArcana(count: TarotCount, sample: () => number = Math.random): number[] {
  if (count !== 1 && count !== 2 && count !== 3) throw new RangeError("Elige uno, dos o tres arcanos.");
  // Fisher-Yates: todas las cartas tienen igual oportunidad y no hay repeticiones.
  const cards = ARCANA.map(card => Number(card.id));
  for (let i = cards.length - 1; i > 0; i--) {
    const value = sample();
    if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError("Valor aleatorio fuera de rango.");
    const j = Math.floor(value * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards.slice(0, count);
}

export function selectArcano(current: readonly number[], card: number, count: TarotCount): number[] {
  if (!ARCANA.some(arcano => arcano.id === card) || (count !== 1 && count !== 2 && count !== 3)) return [...current];
  if (current.includes(card)) return current.filter(id => id !== card);
  if (current.length >= count) return [...current];
  return [...current, card];
}

export function themeDetails(theme: TarotTheme) {
  return TAROT_THEMES.find(item => item.id === theme) ?? TAROT_THEMES[0];
}

export function positionDetails(count: TarotCount, index: number) {
  return count === 3 ? TRIPLE_POSITIONS[index] ?? SINGLE_POSITION : count === 2 ? DOUBLE_POSITIONS[index] ?? SINGLE_POSITION : SINGLE_POSITION;
}

export function reflectionText(ids: readonly number[], count: TarotCount, mode: TarotMode, theme: TarotTheme, intention: string): string {
  const title = mode === "random" ? "Tirada aleatoria de tarot simbólico" : mode === "physical" ? "Tirada física registrada por mí · lectura al derecho" : "Elección consciente de tarot simbólico";
  const detail = themeDetails(theme);
  const context = intention.trim();
  const valid = [...new Set(ids)].map(id => ARCANA.find(card => card.id === id)).filter((card): card is Arcano => Boolean(card)).slice(0, count);
  return [
    title + " · " + detail.name,
    ...(context ? ["Intención que elegí: " + context] : []),
    ...valid.map((card, index) => positionDetails(count, index).label + " · " + card.name + " (" + card.keyword + "). " + positionDetails(count, index).cue + " " + card.question),
    "Posible acción: " + detail.action,
    "¿Qué significado encuentro en esta experiencia y qué prefiero dejar abierto?",
  ].join("\n");
}

/** Interpretación local transparente, basada exclusivamente en cartas reveladas. */
export function integratedReading(ids: readonly number[], theme: TarotTheme) {
  const cards = [...new Set(ids)].map(id=>ARCANA.find(c=>c.id===id)).filter((c):c is Arcano=>!!c);
  if (!cards.length) return null;
  const first=cards[0],last=cards[cards.length-1],middle=cards.length===3?cards[1]:null;
  const detail=themeDetails(theme);
  const contextual: Record<TarotTheme,string> = {
    general:"En lo cotidiano, presta atención a los hechos que te den información nueva, incluso si no coinciden con tu primera interpretación.",
    work:"En tus proyectos, observa si aparecen conversaciones, tareas o propuestas concretas que encajen con esta dirección. La calidad del acuerdo importa más que forzar un resultado.",
    relationships:"En tus vínculos, observa gestos y conversaciones reales. Una apertura simbólica no demuestra lo que otra persona siente ni garantiza su respuesta.",
    wellbeing:"En tu día a día, puedes observar tu ritmo y reservar espacio para ti. Esto no es una valoración de salud ni una recomendación terapéutica profesional.",
    change:"En una decisión, permite que esta perspectiva te ayude a considerar alternativas y contrasta sus consecuencias antes de avanzar."
  };
  return {
    essential: cards.length===1 ? first.meaning+" La clave simbólica es "+first.keyword.toLowerCase()+": no necesitas convertir la lectura en una obligación." : "La tirada comienza con "+first.name+" ("+first.keyword.toLowerCase()+")"+(middle?", pasa por "+middle.name+" ("+middle.keyword.toLowerCase()+")":"")+" y se orienta hacia "+last.name+" ("+last.keyword.toLowerCase()+"). Juntas dibujan una posibilidad de movimiento, no un destino cerrado.",
    predictive: "En los próximos días, simbólicamente, "+last.trend+". "+contextual[theme]+" Esta es una tendencia imaginada desde las cartas, no una probabilidad ni una certeza.",
    evolutionary: first.meaning+" "+(middle?"El puente de "+middle.name+" es: "+middle.meaning+" ":"")+(cards.length>1?last.name+" añade esta perspectiva: "+last.meaning+" ":"")+"Observa qué parte de este recorrido tiene relación con tu experiencia y qué parte no encaja.",
    therapeutic: "Desde el autoconocimiento, sin diagnóstico ni juicio, "+first.question+" "+(cards.length>1?last.question+" ":"")+detail.action,
    reflection: "Si dejaras de buscar una garantía sobre el futuro, ¿qué elección consciente podrías hacer hoy a partir de lo que la lectura te ha hecho observar?"
  };
}

/** Transfer only the user's actual ordered cards to the conversation. */
export function tarotReadingQuestion(ids: readonly number[], count: TarotCount, mode: TarotMode, theme: TarotTheme, intention: string): string {
  const valid = [...new Set(ids)].map(id=>ARCANA.find(c=>c.id===id)).filter((c):c is Arcano=>!!c).slice(0,count);
  const source = mode === "random" ? "azar en la aplicación" : mode === "physical" ? "tirada física que he registrado, al derecho" : "elección consciente";
  return "Mi lectura simbólica ("+source+"): "+valid.map((card,index)=>positionDetails(count,index).label+": "+card.name).join("; ")+". Tema: "+themeDetails(theme).name+(intention.trim()?". Pregunta: "+intention.trim().slice(0,200):"")+". Integra las tres miradas en una lectura, sin certezas. Conserva estas cartas y su orden; no hagas una tirada distinta.";
}
