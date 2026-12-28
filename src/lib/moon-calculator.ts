// Astronomical calculations: Astronomy Engine (MIT), independent of symbolic interpretation.
import { Body, EclipticGeoMoon, Illumination, MoonPhase, SearchMoonPhase, Seasons } from 'astronomy-engine';

export const DEFAULT_TIME_ZONE = 'Europe/Madrid';
export const SYMBOLIC_DISCLAIMER = 'Interpretación simbólica general y puntuaciones orientativas, no predicciones ni mediciones científicas. No constituye una carta natal ni asesoramiento médico, legal o financiero.';
export function validateTimeZone(input: unknown = DEFAULT_TIME_ZONE): string {
  if (typeof input !== 'string' || input.length > 100 || !input || !/^[A-Za-z0-9_+/-]+$/.test(input)) {
    throw new RangeError('Zona horaria IANA no válida');
  }
  // Reject UTC offset notation: accept named IANA zones or UTC.
  if (!input.includes('/') && input !== 'UTC') throw new RangeError('Zona horaria IANA no válida');
  try { return new Intl.DateTimeFormat('en-US', { timeZone: input }).resolvedOptions().timeZone; }
  catch { throw new RangeError('Zona horaria IANA no válida'); }
}
export function localDateKey(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year:'numeric', month:'2-digit', day:'2-digit' }).formatToParts(date);
  const get = (type:string) => parts.find(p=>p.type===type)?.value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}
// Build local noon by solving for the timezone offset at that date, not the current offset.
export function localNoon(dateKey: string, timeZone: string): Date {
  const wanted = Date.parse(dateKey + 'T12:00:00Z');
  let guess = wanted;
  const formatter = new Intl.DateTimeFormat('en-CA', { timeZone, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23' });
  for (let i=0;i<4;i++) {
    const parts=formatter.formatToParts(new Date(guess));
    const get=(type:string)=>Number(parts.find(p=>p.type===type)?.value);
    const represented=Date.UTC(get('year'),get('month')-1,get('day'),get('hour'),get('minute'),get('second'));
    const drift=wanted-represented;
    if (!drift) return new Date(guess);
    guess+=drift;
  }
  if (localDateKey(new Date(guess),timeZone)!==dateKey) throw new RangeError('Fecha local no disponible');
  return new Date(guess);
}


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
  symbolic: true;
  symbolicDisclaimer: string;
  astronomy: {
    source: string;
    at: string;
    timeZone: string;
    localDate: string;
    longitude: number;
    phaseAngle: number;
    illumination: number;
    lastNewMoon: string;
    scope: string;
    accuracy: string;
  };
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

function getMoonPhase(angle: number, hemisphere: Hemisphere = 'north'): { name: string; emoji: string; index: number } {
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

  const phaseIndex = Math.floor((angle + 22.5) / 45) % 8;

  const phase = northPhases[phaseIndex];

  // In southern hemisphere, the illuminated side appears mirrored
  // Waxing crescent (right-lit in north) looks like waning crescent in south, etc.
  if (hemisphere === 'south') {
    const southEmojis = ['🌑', '🌘', '🌗', '🌖', '🌕', '🌔', '🌓', '🌒'];
    return { ...phase, emoji: southEmojis[phaseIndex] };
  }

  return phase;
}

// Tropical geocentric longitude is identical worldwide. Hemisphere only changes
// visual emoji and optional seasonal context.
function getMoonSign(longitude: number): typeof ZODIAC_SIGNS[0] {
  return ZODIAC_SIGNS[Math.floor(longitude / 30) % 12];
}
function getSeason(date: Date, hemisphere: Hemisphere, timeZone: string): string {
  const year=Number(localDateKey(date,timeZone).slice(0,4));
  const events=Seasons(year);
  const northSeason = date < events.mar_equinox.date || date >= events.dec_solstice.date
    ? 'Invierno' : date < events.jun_solstice.date ? 'Primavera' : date < events.sep_equinox.date ? 'Verano' : 'Otoño';
  if (hemisphere==='north') return northSeason;
  return ({Invierno:'Verano', Primavera:'Otoño', Verano:'Invierno', Otoño:'Primavera'})[northSeason];
}
// Seasonal energy modifiers for southern hemisphere
// In the south, fire signs in summer (north's winter) get a boost, etc.
function getSeasonalEnergyModifier(sign: typeof ZODIAC_SIGNS[0], hemisphere: Hemisphere, season: string): number {
  if (hemisphere === 'north') return 0;

  // Stronger modifiers (±2) so differences are clearly visible
  const seasonElementBonus: Record<string, Record<string, number>> = {
    'Verano': { 'Fuego': 2.0, 'Aire': 1.0, 'Tierra': -1.5, 'Agua': -2.0 },
    'Invierno': { 'Agua': 2.0, 'Tierra': 1.0, 'Fuego': -1.5, 'Aire': -1.0 },
    'Primavera': { 'Tierra': 2.0, 'Fuego': 1.0, 'Agua': 0.5, 'Aire': 0.5 },
    'Otoño': { 'Aire': 2.0, 'Agua': 1.0, 'Fuego': -0.5, 'Tierra': 0.5 },
  };

  return seasonElementBonus[season]?.[sign.element] || 0;
}

// Energy scoring based on phase and sign
function calculateEnergyScore(phaseIndex: number, sign: typeof ZODIAC_SIGNS[0], hemisphere: Hemisphere, season: string): number {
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
  score += getSeasonalEnergyModifier(sign, hemisphere, season);

  return Math.min(10, Math.max(1, Math.round(score)));
}

function generateFavorable(sign: typeof ZODIAC_SIGNS[0], phaseIndex: number, hemisphere: Hemisphere, season: string): string[] {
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

function generateAvoid(sign: typeof ZODIAC_SIGNS[0], phaseIndex: number, hemisphere: Hemisphere, season: string): string[] {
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

  const modifiers = signModifiers[sign.name] || {};

  return ACTIVITIES.map(act => {
    const mod = modifiers[act.name] || 0;
    let score = energyScore + mod;
    score = Math.min(10, Math.max(1, Math.round(score)));
    return {
      name: act.name,
      emoji: act.emoji,
      score,
      description: `Invitación simbólica para reflexionar sobre ${act.name.toLowerCase()}; adapta tus decisiones a tus circunstancias.`,
    };
  });
}

export function getMoonDataForDate(date: Date, hemisphere: Hemisphere = 'north', timeZone = DEFAULT_TIME_ZONE): MoonData {
  timeZone=validateTimeZone(timeZone);
  const year=date.getUTCFullYear();
  if (!Number.isFinite(date.getTime()) || year < 1900 || year > 2100) throw new RangeError('Fecha fuera del intervalo del piloto (1900–2100)');
  const phaseAngle = MoonPhase(date);
  const longitude = EclipticGeoMoon(date).lon;
  const illumination = Illumination(Body.Moon,date).phase_fraction*100;
  const previous = SearchMoonPhase(0,date,-40);
  if (!previous) throw new Error('No se pudo calcular la Luna nueva anterior');
  const age=Math.max(0,(date.getTime()-previous.date.getTime())/86400000);
  const phase = getMoonPhase(phaseAngle, hemisphere);
  const sign=getMoonSign(longitude);
  const season=getSeason(date,hemisphere,timeZone);
  const localDate=localDateKey(date,timeZone);
  const energyScore=calculateEnergyScore(phase.index,sign,hemisphere,season);
  // Symbolic suggestions use a fixed, non-predictive interpretation; scores retain
  // the existing UI scale as a heuristic, not a physical energy measurement.
  const themes = sign.themes.filter(theme=>theme!=='salud');
  const dailyAdvice=`La fase ${phase.name.toLowerCase()} y el simbolismo de ${sign.name} pueden inspirarte a explorar ${themes.join(', ')}. ¿Qué pequeño paso, si alguno, tiene sentido en tus circunstancias reales?`;
  const favorable=generateFavorable(sign,phase.index,hemisphere,season).map(x=>x==='Tomar decisiones rápidas'?'Revisar decisiones con calma':x);
  const avoid=generateAvoid(sign,phase.index,hemisphere,season);
  const activities=calculateActivityScores(sign,phase.index,energyScore);
  return {
    phase:phase.name, phaseEmoji:phase.emoji, phaseIndex:phase.index,
    illumination:Math.round(illumination), sign:sign.name, signEmoji:sign.emoji,
    signElement:sign.element, signThemes:themes, age:Math.round(age*10)/10,
    energyScore, dailyAdvice, favorable, avoid, activities, hemisphere, season,
    symbolic:true, symbolicDisclaimer:SYMBOLIC_DISCLAIMER,
    astronomy:{
      source:'Astronomy Engine 2.1.19 (MIT)',
      at:date.toISOString(), timeZone, localDate,
      longitude, phaseAngle, illumination,
      lastNewMoon:previous.date.toISOString(),
      scope:'Longitud eclíptica tropical geocéntrica de la fecha y fase lunar; sin carta natal ni tránsitos personales.',
      accuracy:'Intervalo del piloto: 1900–2100. Precisión nominal del motor ~1 minuto de arco, no garantiza el signo cerca del límite. Fase agrupada en ocho intervalos; emoji ilustrativo.',
    },
  };
}

function formattedData(date:Date,hemisphere:Hemisphere,timeZone:string) {
  const data=getMoonDataForDate(date,hemisphere,timeZone);
  const dateStr=new Intl.DateTimeFormat('es-ES',{timeZone,weekday:'long',year:'numeric',month:'long',day:'numeric'}).format(date);
  const dayName=new Intl.DateTimeFormat('es-ES',{timeZone,weekday:'long'}).format(date);
  return {...data,dateStr,dayName};
}

export function getTodayMoonData(hemisphere: Hemisphere = 'north', timeZone=DEFAULT_TIME_ZONE, now=new Date()) {
  return formattedData(now,hemisphere,validateTimeZone(timeZone));
}

export function getWeeklyMoonData(hemisphere: Hemisphere = 'north', timeZone=DEFAULT_TIME_ZONE, now=new Date()) {
  timeZone=validateTimeZone(timeZone);
  const todayKey=localDateKey(now,timeZone);
  const monday=new Date(todayKey+'T12:00:00Z');
  const day=(monday.getUTCDay()+6)%7;
  monday.setUTCDate(monday.getUTCDate()-day);
  const dayNames=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
  return dayNames.map((dayShort,i)=>{
    const date=new Date(monday);
    date.setUTCDate(date.getUTCDate()+i);
    const key=date.toISOString().slice(0,10);
    const isToday=key===todayKey;
    const instant=isToday?now:localNoon(key,timeZone);
    return {...formattedData(instant,hemisphere,timeZone),dayShort,isToday};
  });
}
export type { MoonData, ActivityScore };
