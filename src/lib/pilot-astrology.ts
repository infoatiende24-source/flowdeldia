import { Body, Ecliptic, EclipticGeoMoon, GeoVector, MoonPhase, SunPosition } from 'astronomy-engine';

const signs = ['Aries','Tauro','Géminis','Cáncer','Leo','Virgo','Libra','Escorpio','Sagitario','Capricornio','Acuario','Piscis'] as const;
const glyphs = ['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];
const signThemes = [
  'iniciativa y autonomía', 'estabilidad y recursos', 'curiosidad y comunicación',
  'cuidado y pertenencia', 'creatividad y expresión', 'discernimiento y organización',
  'equilibrio y diálogo', 'transformación y límites', 'aprendizaje y perspectiva',
  'compromiso y estructura', 'libertad e innovación', 'imaginación y sensibilidad',
];
const positions = [
  {id:'sun', name:'Sol', symbol:'☉', focus:'tus prioridades e intención'},
  {id:'moon', name:'Luna', symbol:'☽', focus:'tus necesidades y experiencias'},
  {id:'mercury', name:'Mercurio', symbol:'☿', focus:'tu comunicación'},
  {id:'venus', name:'Venus', symbol:'♀', focus:'tus valores y vínculos'},
  {id:'mars', name:'Marte', symbol:'♂', focus:'tu iniciativa y tus límites'},
  {id:'jupiter', name:'Júpiter', symbol:'♃', focus:'tus posibilidades de aprendizaje'},
  {id:'saturn', name:'Saturno', symbol:'♄', focus:'tus compromisos'},
] as const;
const planetBodies = { mercury:Body.Mercury, venus:Body.Venus, mars:Body.Mars, jupiter:Body.Jupiter, saturn:Body.Saturn };
export type Focus = 'general' | 'work' | 'relationships' | 'creativity' | 'rest';
export interface BirthInput { date:string; time:string; zone:string; fold?:'earlier'|'later' }
export interface BirthPosition {
  id:string; name:string; symbol:string;
  sign:string; glyph:string; longitude:number|null; degrees:number|null; possibleSigns:string[];
}
export interface LunarAspect { name:string; target:string; targetSymbol:string; separation:number; orb:number; angle:number; focus:string }
export interface AstrologyReading {
  birthInstant:string|null; birthDate:string; zone:string; exactTime:boolean;
  natal:BirthPosition[]; currentMoon:BirthPosition; currentAt:string; phaseAngle:number;
  aspects:LunarAspect[]; question:string; action:string; symbolic:string; caveats:string[];
}
export class AstrologyError extends Error {
  readonly code:'date'|'time'|'zone'|'future'|'gap'|'fold';
  constructor(code:'date'|'time'|'zone'|'future'|'gap'|'fold',message:string) { super(message); this.name='AstrologyError'; this.code=code; }
}
const normalize = (degree:number) => (degree%360 +360)%360;
const toSign = (degree:number) => Math.floor(normalize(degree)/30);
const rounding=(n:number)=>Math.round(n*100)/100;
function checkedZone(zone:string):string {
  if(typeof zone!=='string' || (zone!=='UTC' && !zone.includes('/')) || zone.length>100) throw new AstrologyError('zone','Elige una zona horaria IANA válida, como Europe/Madrid.');
  try { return new Intl.DateTimeFormat('en-GB',{timeZone:zone}).resolvedOptions().timeZone; }
  catch { throw new AstrologyError('zone','No reconozco esa zona horaria. Prueba Europe/Madrid o America/Bogota.'); }
}
function parseDate(date:string) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new AstrologyError('date','Introduce una fecha de nacimiento válida.');
  const d=new Date(date+'T00:00:00.000Z');
  if(!Number.isFinite(d.getTime()) || d.toISOString().slice(0,10)!==date || d.getUTCFullYear()<1900 || d.getUTCFullYear()>2100)
    throw new AstrologyError('date','Fecha inválida o fuera del intervalo de la demo (1900–2100).');
  return d.getTime();
}
function parseTime(time:string) {
  if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new AstrologyError('time','Introduce la hora local en formato HH:MM.');
  return Number(time.slice(0,2))*3600000+Number(time.slice(3,5))*60000;
}
function formatter(zone:string) {
  return new Intl.DateTimeFormat('en-CA',{timeZone:zone,calendar:'gregory',numberingSystem:'latn',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
}
function localParts(instant:number, f:Intl.DateTimeFormat) {
  const parts=f.formatToParts(new Date(instant));
  const get=(key:string)=>Number(parts.find(p=>p.type===key)?.value);
  return Date.UTC(get('year'),get('month')-1,get('day'),get('hour'),get('minute'),get('second'));
}
// Local datetime can resolve to zero instants (DST gap), one, or two (DST fold).
// Probe the neighboring offsets and validate the roundtrip; never pick an offset silently.
function candidates(wall:number,f:Intl.DateTimeFormat) {
  const offsets=new Set<number>();
  for(let i=-48;i<=48;i+=6) {
    const probe=wall+i*3600000;
    offsets.add(localParts(probe,f)-probe);
  }
  return [...new Set([...offsets].map(offset=>wall-offset).filter(instant=>localParts(instant,f)===wall))].sort((a,b)=>a-b);
}
export function localBirthInstants(date:string,time:string,zone:string):Date[] {
  const wall=parseDate(date)+parseTime(time);
  return candidates(wall,formatter(checkedZone(zone))).map(ms=>new Date(ms));
}
function localDayBounds(day:number,f:Intl.DateTimeFormat):[number,number] {
  const noon=candidates(day+12*3600000,f);
  if(!noon.length) throw new AstrologyError('gap','No puedo resolver esa fecha civil en esta zona horaria. Comprueba los datos.');
  // Binary search the start and end of the local calendar day. This accounts for
  // 23/25-hour DST days and a non-24-hour day after offset changes.
  const dayKey=(t:number)=>Math.floor(localParts(Math.floor(t/1000)*1000,f)/86400000);
  const target=Math.floor(day/86400000);
  const edge=(start:number,end:number,condition:(x:number)=>boolean)=>{
    while(end-start>1000) {
      const mid=Math.floor((start+end)/2000)*1000;
      if(condition(mid)) end=mid; else start=mid;
    }
    return end;
  };
  return [edge(noon[0]-48*3600000,noon[0],x=>dayKey(x)>=target),edge(noon[noon.length-1],noon[noon.length-1]+48*3600000,x=>dayKey(x)>target)];
}
function longitude(id:typeof positions[number]['id'],date:Date) {
  if(id==='sun') return normalize(SunPosition(date).elon);
  if(id==='moon') return normalize(EclipticGeoMoon(date).lon);
  return normalize(Ecliptic(GeoVector(planetBodies[id],date,true)).elon);
}
function getPosition(p:typeof positions[number], date:Date):BirthPosition {
  const value=longitude(p.id,date), sign=toSign(value);
  return {id:p.id,name:p.name,symbol:p.symbol,sign:signs[sign],glyph:glyphs[sign],longitude:value,degrees:value%30,possibleSigns:[signs[sign]]};
}
function dayPosition(p:typeof positions[number],start:number,end:number):BirthPosition {
  // Report approximate sign coverage over the civil day, not degree-level data.
  // Samples every 15 minutes avoid invented birth-hour precision and account for sign ingress.
  const coverage=new Set<number>();
  for(let t=start;t<end;t+=15*60000) coverage.add(toSign(longitude(p.id,new Date(t))));
  coverage.add(toSign(longitude(p.id,new Date(end-1000))));
  const indexes=[...coverage], possibleSigns=indexes.map(i=>signs[i]);
  return {id:p.id,name:p.name,symbol:p.symbol,sign:possibleSigns.join(' / '),glyph:indexes.map(i=>glyphs[i]).join(' '),longitude:null,degrees:null,possibleSigns};
}
const aspectTypes=[
  {name:'Conjunción',angle:0,maxOrb:5},{name:'Sextil',angle:60,maxOrb:3},
  {name:'Cuadratura',angle:90,maxOrb:4},{name:'Trígono',angle:120,maxOrb:4},{name:'Oposición',angle:180,maxOrb:5},
] as const;
export function getLunarAspects(current:number,natal:BirthPosition[]):LunarAspect[] {
  return natal.flatMap(p=>{
    if(p.longitude===null) return [];
    const separation=Math.min(normalize(current-p.longitude),normalize(p.longitude-current));
    const a=aspectTypes.find(x=>Math.abs(separation-x.angle)<=x.maxOrb);
    if(!a) return [];
    const focus=positions.find(x=>x.id===p.id)?.focus||'tu experiencia';
    return [{name:a.name,target:p.name,targetSymbol:p.symbol,separation:rounding(separation),orb:rounding(Math.abs(separation-a.angle)),angle:a.angle,focus}];
  }).sort((a,b)=>a.orb-b.orb);
}
const promptByFocus:Record<Focus,{question:string;action:string}>={
  general:{question:'¿Qué parte de tu experiencia necesita ser escuchada hoy, sin intentar cambiarla inmediatamente?',action:'Dedica cinco minutos a describir un hecho, una sensación y una posibilidad. Elige un pequeño paso solo si tiene sentido.'},
  work:{question:'¿Qué proyecto o conversación merece tu atención real, más allá de tus expectativas de resultado?',action:'Identifica una prioridad que dependa de ti. Escribe una pregunta abierta para escuchar una necesidad o aclara el siguiente paso de ese proyecto.'},
  relationships:{question:'¿Qué necesitas expresar o escuchar sin presuponer lo que la otra persona siente?',action:'Formula una frase en primera persona y una pregunta abierta. Elige si quieres compartirlas, respetando los límites de ambos.'},
  creativity:{question:'¿Qué explorarías hoy si durante diez minutos no tuvieras que producir nada perfecto?',action:'Esboza una idea sin juzgarla. Anota qué te interesó del proceso, no si fue un éxito.'},
  rest:{question:'¿Qué señales de tu experiencia te recuerdan la necesidad de bajar el ritmo?',action:'Si tus circunstancias lo permiten, reserva unos minutos sin tareas para observar tu respiración, tu entorno o lo que sientes.'},
};
export function buildAstrologyReading(input:BirthInput,focus:Focus='general',now=new Date()):AstrologyReading {
  const day=parseDate(input.date),zone=checkedZone(input.zone);
  const exactTime=Boolean(input.time);
  if(day>now.getTime()+86400000) throw new AstrologyError('future','La fecha de nacimiento no puede ser futura.');
  const f=formatter(zone);
  let birth:Date|null=null;
  let natal:BirthPosition[];
  if(exactTime) {
    const times=localBirthInstants(input.date,input.time,zone);
    if(!times.length) throw new AstrologyError('gap','Esa hora local no existió por un cambio de hora. Comprueba el dato o deja la hora en blanco.');
    if(times.length>1&&!input.fold) throw new AstrologyError('fold','Esa hora se repitió por un cambio de hora. Indica si era la primera o la segunda vez, o deja la hora vacía.');
    birth=input.fold==='later'?times[times.length-1]:times[0];
    if(birth>now) throw new AstrologyError('future','La fecha de nacimiento no puede ser futura.');
    natal=positions.map(p=>getPosition(p,birth!));
  } else {
    const [start,end]=localDayBounds(day,f);
    if(start>now.getTime()) throw new AstrologyError('future','La fecha de nacimiento no puede ser futura.');
    natal=positions.map(p=>dayPosition(p,start,end));
  }
  const currentMoon=getPosition(positions[1],now);
  const aspects=exactTime?getLunarAspects(currentMoon.longitude!,natal):[];
  const lunarTheme=signThemes[toSign(currentMoon.longitude!)];
  const next=promptByFocus[focus]||promptByFocus.general;
  const lead=aspects[0];
  const symbolic=lead
    ? `La Luna actual en ${currentMoon.sign} y el aspecto ${lead.name.toLowerCase()} con tu ${lead.target} natal pueden utilizarse simbólicamente para explorar ${lead.focus}, desde ${lunarTheme}. Es una propuesta para observar, no una causa ni una predicción.`
    : `Puedes utilizar el simbolismo de la Luna actual en ${currentMoon.sign}, asociado tradicionalmente a ${lunarTheme}, como marco para observar tu experiencia. ${exactTime?'No hay aspectos principales dentro de los orbes de referencia de esta demo.':'Sin hora natal no asignamos aspectos precisos.'}`;
  return {birthInstant:birth?.toISOString()||null,birthDate:input.date,zone,exactTime,natal,currentMoon,currentAt:now.toISOString(),phaseAngle:MoonPhase(now),aspects,question:next.question,action:next.action,symbolic,caveats:[
    'Cálculo tropical geocéntrico de la fecha con Astronomy Engine 2.1.19 (MIT); intervalo de la demo: 1900–2100. Cerca de un límite de signo puede haber incertidumbre.',
    exactTime?'No se calcula Ascendente, Medio Cielo ni casas: faltan coordenadas precisas y un motor de casas verificado.':'Hora desconocida: signos aproximados comprobados a lo largo de la jornada civil (cada 15 minutos). No se muestran grados, aspectos natales exactos, Ascendente ni casas.',
    'La conversión usa la zona IANA correspondiente al nacimiento. Comprueba que sea correcta; los registros históricos anteriores a 1970 pueden ser incompletos.',
    'Solo se comparan los aspectos principales de Luna actual a posiciones natales (orbes de 3°, 4° o 5° según aspecto). No es una carta natal completa ni una predicción científica.',
  ]};
}
export function formatZodiacDegree(p:BirthPosition) {
  if(p.degrees===null) return 'Hora desconocida';
  // Truncate rather than round across 30º at a sign boundary.
  return `${Math.floor(p.degrees)}° ${String(Math.floor((p.degrees%1)*60)).padStart(2,'0')}′`;
}
