// Astronomical Moon Calculator - All calculations based on UTC, then converted to Madrid timezone
// Uses simplified but accurate astronomical algorithms

const ZODIAC_SIGNS = [
  { name: 'Aries', emoji: '♈', element: 'Fuego', themes: ['acción', 'iniciativa', 'valentía', 'independencia'] },
  { name: 'Tauro', emoji: '♉', element: 'Tierra', themes: ['estabilidad', 'paciencia', 'plenitud', 'sentidos'] },
  { name: 'Géminis', emoji: '♊', element: 'Aire', themes: ['comunicación', 'versatilidad', 'curiosidad', 'conexión'] },
  { name: 'Cáncer', emoji: '♋', element: 'Agua', themes: ['emociones', 'hogar', 'intuición', 'cuidado'] },
  { name: 'Leo', emoji: '♌', element: 'Fuego', themes: ['creatividad', 'expresión', 'corazón', 'brillo'] },
  { name: 'Virgo', emoji: '♍', element: 'Tierra', themes: ['orden', 'mejora', 'hábitos', 'salud', 'detalle'] },
  { name: 'Libra', emoji: '♎', element: 'Aire', themes: ['equilibrio', 'relaciones', 'estética', 'armonía'] },
  { name: 'Escorpio', emoji: '♏', element: 'Agua', themes: ['transformación', 'profundidad', 'poder', 'intensidad'] },
  { name: 'Sagitario', emoji: '♐', element: 'Fuego', themes: ['expansión', 'aventura', 'filosofía', 'optimismo'] },
  { name: 'Capricornio', emoji: '♑', element: 'Tierra', themes: ['disciplina', 'ambición', 'estructura', 'responsabilidad'] },
  { name: 'Acuario', emoji: '♒', element: 'Aire', themes: ['innovación', 'libertad', 'comunidad', 'originalidad'] },
  { name: 'Piscis', emoji: '♓', element: 'Agua', themes: ['intuición', 'sueños', 'compasión', 'espiritualidad'] },
];

export type Hemisphere = 'north' | 'south';

interface MoonData {
  phase: string;
  phaseEmoji: string;
  phaseIndex: number; // 0-7 for 8 phases
  illumination: number; // 0-100
  sign: string;
  signEmoji: string;
  signElement: string;
  signThemes: string[];
  age: number; // days since new moon
  energyScore: number; // 1-10
  dailyAdvice: string;
  favorable: string[];
  avoid: string[];
  activities: ActivityScore[];
  hemisphere: Hemisphere;
  season: string;
}

interface ActivityScore {
  name: string;
  emoji: string;
  score: number;
  description: string;
}

const ACTIVITIES = [
  { name: 'Trabajo', emoji: '💼' },
  { name: 'Negociaciones', emoji: '🤝' },
  { name: 'Llamadas', emoji: '📞' },
  { name: 'Crear contenido', emoji: '🎥' },
  { name: 'Meditación', emoji: '🧘' },
  { name: 'Relaciones', emoji: '❤️' },
  { name: 'Ventas / Dinero', emoji: '💰' },
  { name: 'Limpieza y orden', emoji: '🧹' },
  { name: 'Acción', emoji: '🔥' },
  { name: 'Descanso', emoji: '💤' },
];

// Calculate moon age (days since last new moon) using a known new moon reference
// Reference: New Moon on Jan 6, 2000 18:14 UTC
const SYNODIC_MONTH = 29.53058770576;

function getMoonAge(date: Date): number {
  const refNewMoon = new Date(Date.UTC(2000, 0, 6, 18, 14, 0));
  const diff = date.getTime() - refNewMoon.getTime();
  const days = diff / (1000 * 60 * 60 * 24);
  let age = days % SYNODIC_MONTH;
  if (age < 0) age += SYNODIC_MONTH;
  return age;
}

function getMoonPhase(age: number, hemisphere: Hemisphere = 'north'): { name: string; emoji: string; index: number } {
  // Phase names and indices are the same globally
  // But the visual appearance (emoji) is mirrored in the southern hemisphere
  const northPhases: { name: string; emoji: string; index: number }[] = [
    { name: 'Luna Nueva', emoji: '🌑', index: 0 },
    { name: 'Luna Creciente', emoji: '🌒', index: 1 },
    { name: 'Cuarto Creciente', emoji: '🌓', index: 2 },
    { name: 'Luna Gibosa Creciente', emoji: '🌔', index: 3 },
    { name: 'Luna Llena', emoji: '🌕', index: 4 },
    { name: 'Luna Gibosa Menguante', emoji: '🌖', index: 5 },
    { name: 'Cuarto Menguante', emoji: '🌗', index: 6 },
    { name: 'Luna Menguante', emoji: '🌘', index: 7 },
  ];

  let phaseIndex: number;
  if (age < 1.85) phaseIndex = 0;
  else if (age < 5.53) phaseIndex = 1;
  else if (age < 9.22) phaseIndex = 2;
  else if (age < 12.91) phaseIndex = 3;
  else if (age < 16.61) phaseIndex = 4;
  else if (age < 20.30) phaseIndex = 5;
  else if (age < 23.99) phaseIndex = 6;
  else if (age < 27.68) phaseIndex = 7;
  else phaseIndex = 0;

  const phase = northPhases[phaseIndex];

  // In southern hemisphere, the illuminated side appears mirrored
  // Waxing crescent (right-lit in north) looks like waning crescent in south, etc.
  if (hemisphere === 'south') {
    const southEmojis = ['🌑', '🌘', '🌗', '🌖', '🌕', '🌔', '🌓', '🌒'];
    return { ...phase, emoji: southEmojis[phaseIndex] };
  }

  return phase;
}

function getIllumination(age: number): number {
  // Approximate illumination percentage
  return (1 - Math.cos((2 * Math.PI * age) / SYNODIC_MONTH)) / 2 * 100;
}

// Moon sign calculation using Meeus "Astronomical Algorithms" (Ch.47)
// Accurate to ~0.5° — more than enough for zodiac sign determination (30° per sign)

function getMoonSign(date: Date, hemisphere: Hemisphere = 'north'): typeof ZODIAC_SIGNS[0] {
  // J2000.0 epoch: January 1.5, 2000 TT
  const j2000 = Date.UTC(2000, 0, 1, 12, 0, 0);
  const d = (date.getTime() - j2000) / (86400000); // days since J2000.0

  // Moon's mean longitude (tropical, degrees)
  let L = (218.3164477 + 13.176396 * d) % 360;
  if (L < 0) L += 360;

  // Moon's mean anomaly
  let M = (134.9633964 + 13.064993 * d) % 360;
  if (M < 0) M += 360;

  // Moon's mean elongation (Sun-Moon angle)
  let D = (297.8501921 + 12.190749 * d) % 360;
  if (D < 0) D += 360;

  // Sun's mean anomaly
  let Ms = (357.5291092 + 0.985600 * d) % 360;
  if (Ms < 0) Ms += 360;

  // Moon's argument of latitude
  let F = (93.2720950 + 13.229350 * d) % 360;
  if (F < 0) F += 360;

  const toRad = Math.PI / 180;
  const Mr = M * toRad;
  const Dr = D * toRad;
  const Fr = F * toRad;
  const Msr = Ms * toRad;

  // True longitude: mean + equation of center + main periodic terms
  let longitude = L
    + 6.289 * Math.sin(Mr)              // Equation of center (largest term)
    + 1.274 * Math.sin(2 * Dr - Mr)     // Evection
    - 0.658 * Math.sin(2 * Dr)           // Variation
    + 0.214 * Math.sin(2 * Mr)           // Annual inequality
    - 0.186 * Math.sin(Msr)              // Parallactic inequality
    - 0.114 * Math.sin(2 * Fr);          // Reduction to ecliptic

  longitude = longitude % 360;
  if (longitude < 0) longitude += 360;

  let signIndex = Math.floor(longitude / 30) % 12;

  // Southern hemisphere: use the opposite sign (180° on the zodiac wheel)
  if (hemisphere === 'south') {
    signIndex = (signIndex + 6) % 12;
  }

  return ZODIAC_SIGNS[signIndex];
}

// Get current season based on hemisphere
function getSeason(hemisphere: Hemisphere): string {
  const madridDate = getMadridDate();
  const month = madridDate.getMonth(); // 0-11
  const day = madridDate.getDate();

  // Northern hemisphere seasons (based on Madrid timezone)
  const northSeasons = [
    { name: 'Invierno', start: [12, 21], end: [3, 20] },
    { name: 'Primavera', start: [3, 21], end: [6, 20] },
    { name: 'Verano', start: [6, 21], end: [9, 22] },
    { name: 'Otoño', start: [9, 23], end: [12, 20] },
  ];

  // Use (month+1) because JS months are 0-indexed: July=6, so (6+1)*100+7 = 707
  const monthDay = (month + 1) * 100 + day;
  let northSeason = 'Invierno';
  if (monthDay >= 321 && monthDay <= 620) northSeason = 'Primavera';
  else if (monthDay >= 621 && monthDay <= 922) northSeason = 'Verano';
  else if (monthDay >= 923 && monthDay <= 1220) northSeason = 'Otoño';
  else northSeason = 'Invierno';

  if (hemisphere === 'south') {
  const opposites: Record<string, string> = {
    'Invierno': 'Verano', 'Primavera': 'Otoño',
    'Verano': 'Invierno', 'Otoño': 'Primavera',
  };
    return opposites[northSeason];
  }

  return northSeason;
}

// Seasonal energy modifiers for southern hemisphere
// In the south, fire signs in summer (north's winter) get a boost, etc.
function getSeasonalEnergyModifier(sign: typeof ZODIAC_SIGNS[0], hemisphere: Hemisphere): number {
  if (hemisphere === 'north') return 0;

  const season = getSeason('south');
  // Stronger modifiers (±2) so differences are clearly visible
  const seasonElementBonus: Record<string, Record<string, number>> = {
    'Verano': { 'Fuego': 2.0, 'Aire': 1.0, 'Tierra': -1.5, 'Agua': -2.0 },
    'Invierno': { 'Agua': 2.0, 'Tierra': 1.0, 'Fuego': -1.5, 'Aire': -1.0 },
    'Primavera': { 'Tierra': 2.0, 'Fuego': 1.0, 'Agua': 0.5, 'Aire': 0.5 },
    'Otoño': { 'Aire': 2.0, 'Agua': 1.0, 'Fuego': -0.5, 'Tierra': 0.5 },
  };

  return seasonElementBonus[season]?.[sign.element] || 0;
}

// Complete southern hemisphere advice (completely different texts, not a suffix)
function getSouthernAdvice(sign: typeof ZODIAC_SIGNS[0], season: string): string {
  const adviceBySignAndSeason: Record<string, Record<string, string[]>> = {
    'Aries': {
      'Verano': [
        'El verano del sur enciende tu fuego interior al máximo. Es un día para liderar con pasión, pero evita quemar energías en discusiones innecesarias.',
        'La combinación de Aries con el calor estival te da una fuerza descomunal. Úsala para arrancar ese proyecto que lleva meses esperando.',
      ],
      'Invierno': [
        'El frío del sur enfría tu impulso natural, pero no lo apaga. Hoy es mejor planificar que actuar. Tu energía será más efectiva mañana.',
        'Aries en invierno sureño pide estrategia, no fuerza. Dibuja el mapa de batalla hoy, y ataca cuando la temperatura suba.',
      ],
      'Primavera': [
        'La primavera del sur potencia tu naturaleza pionera. Cada paso que des hoy tiene el impulso de la estación detrás.',
        'Aries y la primavera sureña son una combustión perfecta. Inicia, arriesga, no mires atrás. El terreno es fértil.',
      ],
      'Otoño': [
        'El otoño del sur te pide que recojas los frutos de tu audacia. No inicies nada nuevo hoy, cierra lo abierto.',
        'Aries en otoño sureño necesita canalizar su impulso hacia la finalización. Termina lo que empezaste antes de la temporada de descanso.',
      ],
    },
    'Tauro': {
      'Verano': [
        'El calor estival puede poner testeudo a tu energía taurina. Prioriza el confort y las actividades placenteras sin culpa.',
        'Tauro en verano sureño florece en la sensualidad y el disfrute. Conecta con la naturaleza, cocina algo rico y descansa.',
      ],
      'Invierno': [
        'El invierno del sur es tu aliado. La quietud exterior te permite construir con solidez en tu interior.',
        'Tauro en invierno sureño tiene la mejor energía para finanzas y planes a largo plazo. Afianza tus cimientos.',
      ],
      'Primavera': [
        'La primavera del sur despierta tu lado más creativo y sensorial. Es el momento ideal para todo lo relacionado con la belleza y el bienestar.',
        'Tauro florece con la primavera sureña. Tu conexión con la tierra y los sentidos está en su punto más alto.',
      ],
      'Otoño': [
        'El otoño del sur es temporada de cosecha para Tauro. Recoge lo que has sembrado con paciencia.',
        'Tu energía taurina en otoño sureño pide que consolides tus logros materiales. Buen día para revisar finanzas.',
      ],
    },
    'Géminis': {
      'Verano': [
        'El verano del sur expande tu red de contactos naturalmente. Aprovecha las reuniones sociales y los encuentros casuales para conectar.',
        'Géminis en verano sureño tiene la palabra justa en el momento justo. Las conversaciones de hoy pueden abrir puertas inesperadas.',
      ],
      'Invierno': [
        'El invierno del sur te invita a interiorizar tu comunicación. Escribe, lee, reflexiona. Las palabras tienen más peso en el silencio.',
        'Géminis en invierno sureño encuentra su mejor expresión en lo escrito. Un buen día para ese correo importante o ese diario personal.',
      ],
      'Primavera': [
        'La primavera del sur multiplica tu curiosidad. Hay ideas nuevas en todas partes. Mantente abierto y flexible.',
        'Géminis y la primavera sureña son sinergia pura. Tu mente viaja más rápido que de costumbre, anota todo.',
      ],
      'Otoño': [
        'El otoño del sur te pide profundidad en lugar de amplitud. Menos temas, más profundidad en cada conversación.',
        'Géminis en otoño sureño: elige una sola conversación importante hoy y dale toda tu atención. La calidad supera a la cantidad.',
      ],
    },
    'Cáncer': {
      'Verano': [
        'El verano del sur calienta tus emociones. Tu intuición está potenciada pero también más volátil. Busca el agua para equilibrarte.',
        'Cáncer en verano sureño brilla en el cuidado de los demás. Pero no olvides cuidarte a ti primero hoy.',
      ],
      'Invierno': [
        'El invierno del sur es tu refugio natural. Tu energía emocional está más profunda y clara que nunca.',
        'Cáncer en invierno sureño tiene la intuición más nítida del año. Confía en esa voz interior, no te equivoocará.',
      ],
      'Primavera': [
        'La primavera del suro te invita a renovar tu espacio vital. Decora, reordena, haz de tu hogar un nido fresco.',
        'Cáncer en primavera sureña florece en los vínculos familiares. Es un buen día para sanar heridas del pasado.',
      ],
      'Otoño': [
        'El otoño del sur activa tu nostalgia constructiva. Usa esa melancolía para crear algo hermoso.',
        'Cáncer en otoño sureño: la energía te pide soltar apegos emocionales que ya no te sirven. Limpia tu corazón.',
      ],
    },
    'Leo': {
      'Verano': [
        'El verano del sur es tu escenario principal. Leo brilla con luz propia en esta estación. Sal, crea, muestra al mundo tu talento.',
        'Leo en verano sureño es imparable. Tu creatividad y carisma están al máximo. Aprovecha cada momento.',
      ],
      'Invierno': [
        'El invierno del suro te pide que tu luz sea más íntima. No necesitas un escenario grande hoy, solo los que realmente te importan.',
        'Leo en invierno sureño: cultiva tu creatividad en privado. Lo que gestes ahora será tu gran show en primavera.',
      ],
      'Primavera': [
        'La primavera del sur enciende tu escenario. Es el momento de lanzar proyectos creativos y mostrarte al mundo.',
        'Leo y la primavera sureña son una combinación magnética. Tu presencia atrae oportunidades hoy.',
      ],
      'Otoño': [
        'El otoño del sur te invita a compartir tu brillo con los demás. Mentora, enseña, inspira desde la experiencia.',
        'Leo en otoño sureño: tu liderazgo es más sabio y menos egocéntrico. Guía con generosidad.',
      ],
    },
    'Virgo': {
      'Verano': [
        'El calor estival puede desorganizar tu rutina. Adaptar tus hábitos al verano sin perder la estructura es tu reto de hoy.',
        'Virgo en verano sureño: tu atención al detalle necesita adaptarse. Flexibilidad dentro del orden.',
      ],
      'Invierno': [
        'El invierno del sur es tu temporada estrella. La quietud te permite organizar, planificar y perfeccionar sin distracciones.',
        'Virgo en invierno sureño tiene la mente más clara del año. Aprovecha para revisar sistemas y mejorar procesos.',
      ],
      'Primavera': [
        'La primavera del sur activa tu deseo de renovación. Es el momento perfecto para empezar rutinas saludables.',
        'Virgo en primavera sureña: tu energía de mejora está en su punto óptimo. Cada pequeño cambio cuenta.',
      ],
      'Otoño': [
        'El otoño del sur te pide que sueltes el control en algunas áreas. No todo necesita ser perfecto.',
        'Virgo en otoño sureño: enfoca tu detalle en lo que realmente importa. Deja ir el perfeccionismo en lo trivial.',
      ],
    },
    'Libra': {
      'Verano': [
        'El verano del sur favorece tus encuentros y tu encanto natural. Las relaciones florecen con el calor.',
        'Libra en verano sureño tiene un atractivo magnético. Aprovecha para fortalecer alianzas y resolver conflictos pendientes.',
      ],
      'Invierno': [
        'El invierno del sur te invita a equilibrar tu mundo interior antes de proyectar armonía al exterior.',
        'Libra en invierno sureño: busca la belleza en los pequeños detalles cotidianos. El equilibrio empieza por dentro.',
      ],
      'Primavera': [
        'La primavera del sur es tu estación por excelencia. Todo florece, incluyendo tus relaciones.',
        'Libra en primavera sureña: tu diplomacia y sentido estético están en su mejor momento. Negocia, crea, conecta.',
      ],
      'Otoño': [
        'El otoño del sur te pide que elijas con quién invertir tu energía. Calidad sobre cantidad en relaciones.',
        'Libra en otoño sureño: es momento de equilibrar cuentas emocionales. ¿Qué relación necesita más atención?',
      ],
    },
    'Escorpio': {
      'Verano': [
        'El verano del sur intensifica tu naturaleza profunda. Tu poder de transformación está amplificado por el calor.',
        'Escorpio en verano sureño: las verdades ocultas salen a la luz. Úsalo a tu favor, no en tu contra.',
      ],
      'Invierno': [
        'El invierno del sur es tu aliado estratégico. Tu capacidad de planear a largo plazo está en su punto más agudo.',
        'Escorpio en invierno sureño tiene la intuición más profunda del año. Confía en tus corazonadas.',
      ],
      'Primavera': [
        'La primavera del suro activa tu poder de regeneración. Es un excelente momento para soltar ciclos cerrados.',
        'Escorpio en primavera sureña: renaces con más fuerza. Aprovecha esta energía para transformar lo que te limita.',
      ],
      'Otoño': [
        'El otoño del sur es tu terreno natural. La intensidad de la estación se alinea con tu energía profunda.',
        'Escorpio en otoño sureño: tu poder de investigación y transformación está al máximo. Profundiza sin miedo.',
      ],
    },
    'Sagitario': {
      'Verano': [
        'El verano del sur expande tus horizontes. Es tu mejor estación para viajar, aprender y conectar con otras culturas.',
        'Sagitario en verano sureño es pura aventura. La energía te empuja a explorar. No te quedes quieto hoy.',
      ],
      'Invierno': [
        'El invierno del sur te invita a viajar hacia adentro. La filosofía y la reflexión sustituyen las aventuras físicas.',
        'Sagitario en invierno sureño: estudia, lee, expande tu mente. El viaje interior es tan válido como el exterior.',
      ],
      'Primavera': [
        'La primavera del sur despierta tu espíritu aventurero. Planifica ese viaje, inscríbete en ese curso.',
        'Sagitario en primavera sureña: tu optimismo es contagioso. Comparte tu visión del mundo con quienes te rodean.',
      ],
      'Otoño': [
        'El otoño del sur te pide que aterrices tus ideas. Lleva la filosofía a la práctica concreta.',
        'Sagitario en otoño sureño: comparte lo que has aprendido. Enseñar es la mejor forma de consolidar tu sabiduría.',
      ],
    },
    'Capricornio': {
      'Verano': [
        'El verano del sur puede desestabilizar tu ritmo. Adapta tu disciplina al calor sin perder la estructura.',
        'Capricornio en verano sureño: la clave está en madrugar y aprovechar las horas frescas para lo importante.',
      ],
      'Invierno': [
        'El invierno del sur es tu temporada de poder absoluto. Tu disciplina y ambición están en su punto más alto.',
        'Capricornio en invierno sureño: construye, planifica, avanza. No hay mejor momento del año para tus metas.',
      ],
      'Primavera': [
        'La primavera del suro te da resultados visibles de todo lo que has construido. Disfruta del progreso.',
        'Capricornio en primavera sureña: tus esfuerzos empiezan a dar frutos. Sigue firme, la recompensa viene.',
      ],
      'Otoño': [
        'El otoño del sur te pide evaluar el año. ¿Estás donde querías estar? Ajusta el rumbo si es necesario.',
        'Capricornio en otoño sureño: tu visión a largo plazo es más clara. Planifica el próximo ciclo con sabiduría.',
      ],
    },
    'Acuario': {
      'Verano': [
        'El verano del sur amplifica tu energía social y comunitaria. Conecta con personas que comparten tu visión.',
        'Acuario en verano sureño: tu originalidad brilla más que nunca. Las ideas disruptivas que propones hoy tendrán eco.',
      ],
      'Invierno': [
        'El invierno del sur te da espacio para innovar sin presiones. Tus mejores ideas llegan en la quietud.',
        'Acuario en invierno sureño: la tecnología y el pensamiento ahead-of-time son tus mejores aliados.',
      ],
      'Primavera': [
        'La primavera del sur activa tu vena innovadora. Es momento de probar esas ideas que guardabas.',
        'Acuario en primavera sureña: tu visión del futuro es más nítida. Comparte tus ideas revolucionarias.',
      ],
      'Otoño': [
        'El otoño del sur te pide que lleves tus ideas innovadoras a la práctica. Deja de soñar, empieza a construir.',
        'Acuario en otoño sureño: conecta tu revolución interior con el mundo exterior. Hay gente esperando tus ideas.',
      ],
    },
    'Piscis': {
      'Verano': [
        'El verano del sur puede desbordar tu sensibilidad. Busca el agua literal y metafóricamente para reequilibrarte.',
        'Piscis en verano sureño: tu empatía está amplificada. Cuida tus límites emocionales mientras ayudas a otros.',
      ],
      'Invierno': [
        'El invierno del sur es tu santuario. Tu intuición y conexión espiritual están en su punto más profundo.',
        'Piscis en invierno sureño: los sueños son más vívidos, la creatividad más fluida. Usa esta energía para crear.',
      ],
      'Primavera': [
        'La primavera del sur suaviza tus emociones y abre tu corazón. Un momento ideal para sanar vínculos.',
        'Piscis en primavera sureña: tu compasión tiene más impacto. El arte que crees hoy tocará corazones.',
      ],
      'Otoño': [
        'El otoño del sur profundiza tu mundo interior. La introspección te revela respuestas que buscabas.',
        'Piscis en otoño sureño: tu conexión con lo invisible es más fuerte. Medita, crea, sueña despierto.',
      ],
    },
  };

  const seasonAdvices = adviceBySignAndSeason[sign.name]?.[season] || adviceBySignAndSeason['Aries']?.[season] || [];
  if (seasonAdvices.length === 0) return 'La energía del sur te pide adaptarte a la estación actual con flexibilidad y conciencia.';
  const idx = Math.floor((new Date().getDate() + sign.name.length) % seasonAdvices.length);
  return seasonAdvices[idx];
}

function getMadridDate(): Date {
  // Get current time in Madrid timezone
  const now = new Date();
  const madridOffset = 60; // UTC+1 standard, but we need to handle DST
  // Use Intl to get correct Madrid time
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Madrid',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false,
  });
  const parts = formatter.formatToParts(now);
  const get = (type: string) => parts.find(p => p.type === type)?.value || '0';
  return new Date(
    parseInt(get('year')),
    parseInt(get('month')) - 1,
    parseInt(get('day')),
    parseInt(get('hour')),
    parseInt(get('minute')),
    parseInt(get('second'))
  );
}

function getMadridDateString(): string {
  const formatter = new Intl.DateTimeFormat('es-ES', {
    timeZone: 'Europe/Madrid',
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
  return formatter.format(new Date());
}

function getMadridDayName(): string {
  const formatter = new Intl.DateTimeFormat('es-ES', {
    timeZone: 'Europe/Madrid',
    weekday: 'long',
  });
  return formatter.format(new Date());
}

// Energy scoring based on phase and sign
function calculateEnergyScore(phaseIndex: number, sign: typeof ZODIAC_SIGNS[0], hemisphere: Hemisphere = 'north'): number {
  // Base scores by phase
  const phaseScores = [3, 6, 7, 8, 10, 7, 5, 4];
  let score = phaseScores[phaseIndex];

  // Element bonuses
  const elementBonus: Record<string, number> = {
    'Fuego': 1, 'Tierra': 0.5, 'Aire': 0.8, 'Agua': 0.3,
  };
  score += elementBonus[sign.element] || 0;

  // Waxing phases get a small boost
  if (phaseIndex >= 1 && phaseIndex <= 3) score += 0.5;

  // Seasonal modifier for southern hemisphere
  score += getSeasonalEnergyModifier(sign, hemisphere);

  return Math.min(10, Math.max(1, Math.round(score)));
}

function generateDailyAdvice(phase: string, sign: typeof ZODIAC_SIGNS[0], energyScore: number, hemisphere: Hemisphere = 'north'): string {
  const adviceBySign: Record<string, string[]> = {
    'Aries': [
      'La energía de Aries te impulsa a iniciar. No pienses demasiado, actúa.',
      'Hoy es un día de arranque. Ponte en movimiento con lo que lleves posponiendo.',
      'Aries te da el empuje inicial. Da el primer paso sin dudar.',
    ],
    'Tauro': [
      'La energía de Tauro invita a la estabilidad. Afirma lo que ya has construido.',
      'Hoy favorece lo tangible. Conecta con tus sentidos y la naturaleza.',
      'Tauro te pide constancia. Un paso firme vale más que diez dudosos.',
    ],
    'Géminis': [
      'La energía de Géminis favorece la comunicación y los intercambios.',
      'Hoy es ideal para conversar, escribir y conectar con personas clave.',
      'Géminis multiplica las conexiones. Sal de la burbuja y comparte.',
    ],
    'Cáncer': [
      'La energía de Cáncer te conecta con tus emociones y tu entorno cercano.',
      'Hoy favorece el hogar, la familia y el autocuidado emocional.',
      'Escucha lo que sientes hoy. Cáncer amplifica tu intuición.',
    ],
    'Leo': [
      'La energía de Leo ilumina tu creatividad y tu expresión personal.',
      'Hoy es un gran día para mostrar al mundo quien eres. Brilla.',
      'Leo te pide que te visibilices. No te guardes lo mejor.',
    ],
    'Virgo': [
      'Enfócate en organizar tu espacio y tus prioridades. La energía de Virgo favorece el detalle, la estructura y la mejora continua.',
      'Hoy mejora una cosa pequeña que cambie tu semana. Virgo premia la precisión.',
      'La energía de Virgo pide orden. Haz una lista de 3 cosas clave y avanza con método.',
    ],
    'Libra': [
      'La energía de Libra busca equilibrio y armonía en tus relaciones.',
      'Hoy es ideal para resolver conflictos, hacer acuerdos y buscar la belleza.',
      'Libra te invita a escuchar antes de hablar. La diplomacia es tu superpoder hoy.',
    ],
    'Escorpio': [
      'La energía de Escorpio te lleva a lo profundo. No te conformes con la superficie.',
      'Hoy favorece la investigación, la transformación y las conversaciones íntimas.',
      'Escorpio te da poder de transformación. Suelta lo que ya no te sirve.',
    ],
    'Sagitario': [
      'La energía de Sagitario abre horizontes. Piensa en grande hoy.',
      'Hoy favorece el aprendizaje, los viajes y la expansión mental.',
      'Sagitario te invita a salir de la zona de confort. Explora algo nuevo.',
    ],
    'Capricornio': [
      'La energía de Capricornio pide disciplina y estructura.',
      'Hoy es ideal para avanzar en metas a largo plazo y responsabilidades.',
      'Capricornio te recuerda que la constancia vence al talento sin método.',
    ],
    'Acuario': [
      'La energía de Acuario favorece la innovación y el pensamiento diferente.',
      'Hoy es buen día para ideas nuevas, comunidad y romper con lo establecido.',
      'Acuario te pide originalidad. Hay una solución que nadie ha visto aún.',
    ],
    'Piscis': [
      'La energía de Piscis conecta con la intuición y la compasión.',
      'Hoy favorece el arte, los sueños y el cuidado de los demás.',
      'Piscis te invita a escuchar tu voz interior. La respuesta está dentro.',
    ],
  };

  // Southern hemisphere uses completely different advice
  if (hemisphere === 'south') {
    const season = getSeason('south');
    return getSouthernAdvice(sign, season);
  }

  const advices = adviceBySign[sign.name] || adviceBySign['Aries'];
  const index = Math.floor((new Date().getDate() + phase.length) % advices.length);
  return advices[index];
}

function generateFavorable(sign: typeof ZODIAC_SIGNS[0], phaseIndex: number, hemisphere: Hemisphere = 'north'): string[] {
  const base: Record<string, string[]> = {
    'Aries': ['Iniciar proyectos', 'Hacer deporte', 'Tomar decisiones rápidas', 'Competir', 'Liderar'],
    'Tauro': ['Cocinar', 'Conectar con la naturaleza', 'Gestionar dinero', 'Comprar lo esencial', 'Disfrutar del momento'],
    'Géminis': ['Comunicar', 'Escribir', 'Estudiar algo nuevo', 'Socializar', 'Hacer networking'],
    'Cáncer': ['Cuidar la familia', 'Decorar el hogar', 'Cocinar para otros', 'Reflexionar', 'Actividades acuáticas'],
    'Leo': ['Crear', 'Brillar en público', 'Expresarse artísticamente', 'Ser generoso', 'Tomar el protagonismo'],
    'Virgo': ['Organizar y planificar', 'Revisar hábitos', 'Cuidar la salud', 'Trabajar con detalle', 'Hacer limpieza', 'Revisar finanzas personales'],
    'Libra': ['Negociar', 'Resolver conflictos', 'Buscar la belleza', 'Diseñar', 'Armonizar equipos'],
    'Escorpio': ['Investigar', 'Transformar hábitos', 'Terminar ciclos', 'Conversaciones profundas', 'Estrategia'],
    'Sagitario': ['Viajar', 'Estudiar filosofía', 'Hacer deporte al aire libre', 'Enseñar', 'Planificar aventuras'],
    'Capricornio': ['Planificar a largo plazo', 'Trabajar con disciplina', 'Cultivar relaciones profesionales', 'Ahorrar', 'Avanzar en metas'],
    'Acuario': ['Innovar', 'Trabajar en equipo', 'Actividad social', 'Usar tecnología', 'Pensar en grande'],
    'Piscis': ['Meditar', 'Crear arte', 'Ayudar a otros', 'Conectar con el sueño', 'Actividades espirituales'],
  };

  let list = base[sign.name] || base['Aries'];

  // Add phase-specific items
  if (phaseIndex <= 1) list.push('Sembrar intenciones');
  if (phaseIndex >= 1 && phaseIndex <= 3) list.push('Construir progreso');
  if (phaseIndex >= 3 && phaseIndex <= 5) list.push('Culminar proyectos');
  if (phaseIndex >= 5 && phaseIndex <= 7) list.push('Soltar y soltar');

  // Southern hemisphere: prepend season-specific favorable activities so they're visible
  if (hemisphere === 'south') {
    const season = getSeason('south');
    const seasonFavorable: Record<string, string[]> = {
      'Verano': ['Actividades al aire libre', 'Conectar con la naturaleza', 'Socializar'],
      'Invierno': ['Planificar el año', 'Estudiar y formarse', 'Cuidado personal'],
      'Primavera': ['Iniciar proyectos nuevos', 'Conectar con la tierra', 'Actividades creativas'],
      'Otoño': ['Evaluar logros', 'Organizar finanzas', 'Cultivar relaciones profundas'],
    };
    const seasonItems = seasonFavorable[season] || [];
    list = [...seasonItems, ...list];
  }

  return list.slice(0, 6);
}

function generateAvoid(sign: typeof ZODIAC_SIGNS[0], phaseIndex: number, hemisphere: Hemisphere = 'north'): string[] {
  const base: Record<string, string[]> = {
    'Aries': ['Actuar sin pensar', 'Quemar etapas', 'Impaciencia excesiva'],
    'Tauro': ['Apego excesivo', 'Resistencia al cambio', 'Comprar impulsivamente'],
    'Géminis': ['Dispersión', 'Chismorrear', 'Empezar mil cosas'],
    'Cáncer': ['Aislarse', 'Victimismo', 'Sobreproteger'],
    'Leo': ['Egocentrismo', 'Necesitar aprobación', 'Ignorar a otros'],
    'Virgo': ['Obsesionarse con la perfección', 'Criticar en exceso', 'Descuidar el descanso', 'Sobreanalizar todo'],
    'Libra': ['Indecisión', 'Evitar confrontaciones necesarias', 'People-pleasing'],
    'Escorpio': ['Obsesión', 'Manipulación', 'Rencor', 'Desconfianza extrema'],
    'Sagitario': ['Exceso de optimismo', 'Falta de compromiso', 'Prometer sin cumplir'],
    'Capricornio': ['Rigidez excesiva', 'Trabajo sin descanso', 'Pesar todo por el resultado'],
    'Acuario': ['Desconexión emocional', 'Rebeldía sin causa', 'Inconstancia'],
    'Piscis': ['Evasión', 'Falta de límites', 'Victimismo', 'Confundir intuición con miedo'],
  };

  let list = base[sign.name] || base['Aries'];

  // Southern hemisphere: add season-specific avoid items
  if (hemisphere === 'south') {
    const season = getSeason('south');
    const seasonAvoid: Record<string, string[]> = {
      'Verano': ['Sobreesforzarse con el calor', 'Ignorar la hidratación', 'Toma de decisiones impulsivas'],
      'Invierno': ['Aislarse en exceso', 'Ignorar el autocuidado', 'Forzar cambios bruscos'],
      'Primavera': ['Estancarse en la zona de confort', 'Posponer decisiones importantes', 'Descuidar el cuerpo'],
      'Otoño': ['Aferrarse al pasado', 'Iniciar proyectos sin planificar', 'Ignorar las señales del cuerpo'],
    };
    list = [...list, ...(seasonAvoid[season] || [])];
  }

  return list.slice(0, 4);
}

function calculateActivityScores(
  sign: typeof ZODIAC_SIGNS[0],
  phaseIndex: number,
  energyScore: number
): ActivityScore[] {
  const signModifiers: Record<string, Record<string, number>> = {
    'Aries': { 'Trabajo': 1, 'Acción': 2, 'Llamadas': 1, 'Ventas / Dinero': 1, 'Relaciones': 0, 'Meditación': -1 },
    'Tauro': { 'Trabajo': 1, 'Ventas / Dinero': 2, 'Limpieza y orden': 1, 'Descanso': 1, 'Crear contenido': 0, 'Llamadas': -1 },
    'Géminis': { 'Llamadas': 2, 'Crear contenido': 1, 'Negociaciones': 1, 'Trabajo': 0, 'Meditación': -1, 'Descanso': -1 },
    'Cáncer': { 'Relaciones': 2, 'Meditación': 1, 'Llamadas': 1, 'Trabajo': 0, 'Acción': -1, 'Ventas / Dinero': -1 },
    'Leo': { 'Crear contenido': 2, 'Relaciones': 1, 'Acción': 1, 'Trabajo': 0, 'Limpieza y orden': -2, 'Descanso': 0 },
    'Virgo': { 'Limpieza y orden': 2, 'Trabajo': 2, 'Ventas / Dinero': 1, 'Meditación': 1, 'Relaciones': -1, 'Descanso': -2, 'Negociaciones': -1 },
    'Libra': { 'Negociaciones': 2, 'Relaciones': 2, 'Crear contenido': 1, 'Acción': 0, 'Limpieza y orden': -1, 'Descanso': 0 },
    'Escorpio': { 'Negociaciones': 1, 'Meditación': 2, 'Ventas / Dinero': 1, 'Trabajo': 1, 'Llamadas': 0, 'Relaciones': 1, 'Descanso': 0 },
    'Sagitario': { 'Acción': 2, 'Crear contenido': 1, 'Relaciones': 1, 'Meditación': 1, 'Trabajo': 0, 'Limpieza y orden': -2 },
    'Capricornio': { 'Trabajo': 2, 'Acción': 1, 'Ventas / Dinero': 1, 'Limpieza y orden': 1, 'Relaciones': -1, 'Descanso': -2 },
    'Acuario': { 'Crear contenido': 1, 'Negociaciones': 1, 'Llamadas': 1, 'Acción': 1, 'Relaciones': 0, 'Descanso': -1 },
    'Piscis': { 'Meditación': 2, 'Crear contenido': 2, 'Relaciones': 1, 'Descanso': 1, 'Acción': -1, 'Trabajo': -1 },
  };

  const descriptions: Record<string, Record<string, string>> = {
    'Aries': {
      'Trabajo': 'Día excelente para lanzar tareas nuevas y tomar la iniciativa.',
      'Negociaciones': 'Tu energía directa puede ser un arma de doble filo. Sé asertivo, no agresivo.',
      'Llamadas': 'Buen momento para llamadas de acción. Ve directo al grano.',
      'Crear contenido': 'Buen día para contenido enérgico y motivacional.',
      'Meditación': 'La mente está muy activa. Prueba meditación en movimiento.',
      'Relaciones': 'Más enfocado en ti que en los demás. No forzar conexiones hoy.',
      'Ventas / Dinero': 'Buena energía para cerrar ventas con decisión.',
      'Limpieza y orden': 'No es prioridad hoy. Deja la organización para otro momento.',
      'Acción': 'Excelente día para actuar. La energía está de tu lado.',
      'Descanso': 'Difícil parar hoy. Si descansas, hazlo activamente.',
    },
  };

  const genericDescriptions: Record<string, string> = {
    'Trabajo': 'La energía disponible favorece las tareas productivas del día.',
    'Negociaciones': 'Revisa el contexto antes de negociar. Hay matices a considerar.',
    'Llamadas': 'Día propicio para comunicaciones. Adapta tu mensaje al momento.',
    'Crear contenido': 'Buen momento para la creación. Canaliza la energía disponible.',
    'Meditación': 'La energía de hoy apoya la introspección y el silencio interior.',
    'Relaciones': 'Presta atención a cómo te sientes en tus interacciones hoy.',
    'Ventas / Dinero': 'Revisa tus finanzas con la energía disponible. Hay oportunidades.',
    'Limpieza y orden': 'Día para ordenar si la energía lo permite. No fuerces si no.',
    'Acción': 'Evalúa si la energía te acompaña para pasar a la acción.',
    'Descanso': 'Escucha a tu cuerpo. Si pide descanso, no lo ignores.',
  };

  const modifiers = signModifiers[sign.name] || {};
  const signDescs = descriptions[sign.name] || {};

  return ACTIVITIES.map(act => {
    const mod = modifiers[act.name] || 0;
    let score = energyScore + mod;
    score = Math.min(10, Math.max(1, Math.round(score)));
    return {
      name: act.name,
      emoji: act.emoji,
      score,
      description: signDescs[act.name] || genericDescriptions[act.name],
    };
  });
}

export function getMoonDataForDate(date: Date, hemisphere: Hemisphere = 'north'): MoonData {
  const age = getMoonAge(date);
  const phase = getMoonPhase(age, hemisphere);
  const illumination = getIllumination(age);
  const sign = getMoonSign(date, hemisphere);
  const energyScore = calculateEnergyScore(phase.index, sign, hemisphere);
  const dailyAdvice = generateDailyAdvice(phase.name, sign, energyScore, hemisphere);
  const favorable = generateFavorable(sign, phase.index, hemisphere);
  const avoid = generateAvoid(sign, phase.index, hemisphere);
  const activities = calculateActivityScores(sign, phase.index, energyScore);
  const season = getSeason(hemisphere);

  return {
    phase: phase.name,
    phaseEmoji: phase.emoji,
    phaseIndex: phase.index,
    illumination: Math.round(illumination),
    sign: sign.name,
    signEmoji: sign.emoji,
    signElement: sign.element,
    signThemes: sign.themes,
    age: Math.round(age * 10) / 10,
    energyScore,
    dailyAdvice,
    favorable,
    avoid,
    activities,
    hemisphere,
    season,
  };
}

export function getTodayMoonData(hemisphere: Hemisphere = 'north'): MoonData & { dateStr: string; dayName: string } {
  const madridDate = getMadridDate();
  const data = getMoonDataForDate(madridDate, hemisphere);
  return {
    ...data,
    dateStr: getMadridDateString(),
    dayName: getMadridDayName(),
  };
}

export function getWeeklyMoonData(hemisphere: Hemisphere = 'north'): (MoonData & { dateStr: string; dayName: string; dayShort: string; isToday: boolean })[] {
  const week: (MoonData & { dateStr: string; dayName: string; dayShort: string; isToday: boolean })[] = [];
  const now = new Date();

  // Find Monday of current week (Europe/Madrid)
  const madridDay = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Madrid', weekday: 'short' }).format(now);
  const dayMap: Record<string, number> = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };
  const currentDay = dayMap[madridDay] ?? 0;
  const mondayOffset = -currentDay;

  const dayNamesShort = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

  for (let i = 0; i < 7; i++) {
    const dayDate = new Date(now);
    dayDate.setDate(dayDate.getDate() + mondayOffset + i);
    // Set to noon Madrid time for consistent moon reading
    dayDate.setHours(14, 0, 0, 0);

    const data = getMoonDataForDate(dayDate, hemisphere);

    const formatter = new Intl.DateTimeFormat('es-ES', {
      timeZone: 'Europe/Madrid',
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });
    const formatterShort = new Intl.DateTimeFormat('es-ES', {
      timeZone: 'Europe/Madrid',
      weekday: 'long',
    });

    const checkDate = new Date(now);
    checkDate.setDate(checkDate.getDate() + mondayOffset + i);

    week.push({
      ...data,
      dateStr: formatter.format(checkDate),
      dayName: formatterShort.format(checkDate),
      dayShort: dayNamesShort[i],
      isToday: i === currentDay,
    });
  }

  return week;
}

export type { MoonData, ActivityScore };