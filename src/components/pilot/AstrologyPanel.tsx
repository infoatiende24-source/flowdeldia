"use client";
import { useState, type FormEvent } from "react";
import { buildAstrologyReading, AstrologyError, formatZodiacDegree, type AstrologyReading, type BirthPosition, type Focus } from "../../lib/pilot-astrology";
import styles from "./AstrologyPanel.module.css";

const standardZones = [
  "Europe/Madrid","Europe/London","Europe/Paris","Atlantic/Canary","UTC",
  "America/Mexico_City","America/Bogota","America/Lima","America/Argentina/Buenos_Aires","America/Santiago",
  "America/Caracas","America/Sao_Paulo","America/New_York","America/Los_Angeles",
];
const scopes:{id:Focus;label:string}[]=[
  {id:"general",label:"Mi día"},{id:"work",label:"Trabajo y proyectos"},
  {id:"relationships",label:"Relaciones"},{id:"creativity",label:"Creatividad"},
  {id:"rest",label:"Descanso y presencia"},
];
function Position({position}:{position:BirthPosition}) {
  return <div className={styles.position}><span className={styles.symbol} aria-hidden="true">{position.symbol}</span>
    <div><span className={styles.label}>{position.name}</span><strong>{position.glyph} {position.sign}</strong>
      <small>{position.degrees===null?"Signo aproximado":formatZodiacDegree(position)}</small></div></div>;
}
export function AstrologyPanel({onReflect,onAsk}:{onReflect?:(text:string)=>void;onAsk?:(text:string)=>void}={}) {
  const [date,setDate]=useState("");
  const [time,setTime]=useState("");
  const [zone,setZone]=useState("Europe/Madrid");
  const [fold,setFold]=useState<"earlier"|"later"|undefined>();
  const [focus,setFocus]=useState<Focus>("general");
  const [error,setError]=useState("");
  const [ambiguous,setAmbiguous]=useState(false);
  const [reading,setReading]=useState<AstrologyReading|null>(null);
  const [calculating,setCalculating]=useState(false);
  const zones=Array.from(new Set([...standardZones,...(typeof Intl.supportedValuesOf==="function"?Intl.supportedValuesOf("timeZone"):[])])).sort();
  function clearResult(){setReading(null);setError("");setAmbiguous(false);setFold(undefined);}
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCalculating(true);setError("");setReading(null);
    // Let the browser paint the state before evaluating the unknown-time day.
    await new Promise(resolve=>setTimeout(resolve,30));
    try { setReading(buildAstrologyReading({date,time,zone,fold},focus));setAmbiguous(false); }
    catch(e) {setAmbiguous(e instanceof AstrologyError&&e.code==="fold");setError(e instanceof AstrologyError?e.message:"No se ha podido calcular la lectura. Comprueba los datos e inténtalo de nuevo.");}
    finally {setCalculating(false);}
  }
  function example() {
    setDate("1990-05-15");setTime("09:30");setZone("Europe/Madrid");setFocus("general");clearResult();
  }
  function reset() {setDate("");setTime("");setZone("Europe/Madrid");setFocus("general");clearResult();}
  function reflect(){
    if(!reading||!onReflect)return;
    // Do not pass birth data, exact date or timezone into the journal.
    onReflect(`Astrología simbólica · Luna actual en ${reading.currentMoon.sign}. ${reading.question}\nPropuesta práctica: ${reading.action}`);
  }
  return <section className={styles.root} aria-label="Astrología personalizada" id="astrologia-personalizada">
    <div className={styles.heading}>
      <span className={styles.eyebrow}>01 · TUS CICLOS</span>
      <h2>Tu cielo en diálogo con el de hoy</h2>
      <p>Calcula tus posiciones natales y descubre una propuesta simbólica para reflexionar. No necesitas conocer tu hora exacta para empezar.</p>
    </div>
    <div className={styles.grid}>
      <form className={styles.card} onSubmit={submit}>
        <div className={styles.cardHeading}><span aria-hidden="true">✦</span><div><h3>Tu punto de partida</h3><p>Datos mínimos para calcular, no para identificarte.</p></div></div>
        <div className={styles.fields}>
          <label htmlFor="astro-birth-date">Fecha de nacimiento<input id="astro-birth-date" type="date" min="1900-01-01" max={new Date().toISOString().slice(0,10)} value={date} onChange={event=>{setDate(event.target.value);clearResult()}} required/></label>
          <label htmlFor="astro-birth-time">Hora local <small>(opcional)</small><input type="time" id="astro-birth-time" value={time} onChange={event=>{setTime(event.target.value);clearResult()}}/></label>
          <label className={styles.wide} htmlFor="astro-zone">Zona horaria del nacimiento
            <input id="astro-zone" type="text" list="astro-zones" value={zone} onChange={event=>{setZone(event.target.value);clearResult()}} required autoComplete="off" spellCheck={false} />
            <datalist id="astro-zones">{zones.map(z=><option key={z} value={z}/>)}</datalist>
            <small>Escribe el identificador de la zona de nacimiento, p. ej. Europe/Madrid.</small>
          </label>
        </div>
        {ambiguous&&<label className={styles.fold}>¿Primera o segunda vez de esa hora?
          <select value={fold||""} onChange={event=>{setFold(event.target.value as "earlier"|"later"||undefined);setError("")}}>
            <option value="">Elige una opción</option><option value="earlier">Primera (hora anterior)</option><option value="later">Segunda (hora posterior)</option>
          </select></label>}
        <fieldset className={styles.focus}><legend>¿Qué te interesa explorar hoy?</legend>
          <div className={styles.chips}>{scopes.map(s=><label key={s.id} className={`${styles.chip} ${focus===s.id?styles.selected:""}`}><input type="radio" name="astro-focus" value={s.id} checked={focus===s.id} onChange={()=>{setFocus(s.id);setReading(null)}}/><span>{s.label}</span></label>)}</div>
        </fieldset>
        <p className={styles.privacy}><span aria-hidden="true">◇</span> Tus datos se calculan aquí, en tu navegador. No se envían a una API ni se guardan automáticamente.</p>
        {error&&<p role="alert" className={styles.error}>{error}</p>}
        <button type="submit" className={styles.primary} disabled={calculating}>{calculating?"Calculando las posiciones…":"Calcular mi lectura"} <span aria-hidden="true">→</span></button>
        <div className={styles.links}><button type="button" onClick={example}>Probar ejemplo ficticio</button><button type="button" onClick={reset}>Limpiar datos</button></div>
      </form>
      <div className={styles.card} aria-live="polite">
        {!reading?<div className={styles.placeholder}>
          <div className={styles.orbit} aria-hidden="true"><span>☉</span><i>☽</i></div>
          <span className={styles.eyebrow}>TU MAPA · TU REFLEXIÓN</span>
          <h3>Una lectura que empieza contigo</h3>
          <p>Introduce tus datos o utiliza el ejemplo ficticio. Verás el Sol, la Luna, cinco planetas, la Luna de hoy y los aspectos que se puedan calcular.</p>
          <p className={styles.muted}>No deducimos quién eres ni lo que te va a pasar.</p>
        </div>:<>
          <div className={styles.cardHeading}><span aria-hidden="true">☉</span><div><span className={styles.eyebrow}>DATOS ASTRONÓMICOS</span><h3>Tu cielo natal</h3><p>{reading.exactTime?"Instante calculado con zona horaria IANA.":"Hora no indicada · sin grados precisos"}</p></div></div>
          <div className={styles.positionGrid}>{reading.natal.map(p=><Position key={p.id} position={p}/>)}</div>
          {reading.birthInstant&&<p className={styles.muted}>Instante UTC: <time dateTime={reading.birthInstant}>{new Date(reading.birthInstant).toLocaleString("es-ES",{timeZone:"UTC",dateStyle:"medium",timeStyle:"short"})} UTC</time></p>}
          <div className={styles.lunar}><span className={styles.label}>LUNA DE HOY · {new Intl.DateTimeFormat("es-ES",{timeZone:reading.zone,dateStyle:"medium"}).format(new Date(reading.currentAt))}</span><Position position={reading.currentMoon}/></div>
        </>}
      </div>
    </div>
    {reading&&<div className={styles.result} aria-live="polite">
      <div className={styles.card}>
        <span className={styles.eyebrow}>02 · RELACIONES ANGULARES</span>
        <h3>La Luna actual y tu cielo natal</h3>
        <p>{reading.exactTime?"Aspectos principales dentro de los orbes elegidos para esta demo. Son relaciones angulares, no predicciones.":"Sin hora de nacimiento, no calculamos aspectos personales precisos."}</p>
        {reading.aspects.length?<div className={styles.aspects}>{reading.aspects.map(a=><div key={a.target} className={styles.aspect}><span aria-hidden="true">☽ · {a.targetSymbol}</span><strong>{a.name} · {a.target}</strong><small>Separación {a.separation.toFixed(2)}° · Orbe {a.orb.toFixed(2)}°</small></div>)}</div>:<p className={styles.muted}>{reading.exactTime?"No se han encontrado aspectos principales dentro de estos orbes.":"Si conoces tu hora, actualízala para explorar los aspectos."}</p>}
        <details className={styles.details}><summary>Cómo se calcula y qué falta</summary><ul>{reading.caveats.map(c=><li key={c}>{c}</li>)}</ul></details>
      </div>
      <div className={`${styles.card} ${styles.reflection}`}>
        <span className={styles.eyebrow}>03 · INTERPRETACIÓN SIMBÓLICA</span>
        <h3>Una invitación, no una sentencia</h3><p>{reading.symbolic}</p>
        <div className={styles.question}><span className={styles.label}>PARA OBSERVARTE</span><strong>{reading.question}</strong></div>
        <div className={styles.action}><span className={styles.label}>UN PASO POSIBLE</span><p>{reading.action}</p></div>
        <p className={styles.muted}>La astrología es aquí un lenguaje simbólico; no demuestra causas ni sustituye tu criterio o consejo profesional.</p>
        {onReflect&&<button type="button" className={styles.primary} onClick={reflect}>Llevar esta pregunta a mi diario <span aria-hidden="true">→</span></button>}
        {onAsk&&<button type="button" className="pilot-ghost" onClick={()=>onAsk("Explora simbólicamente estos datos calculados en mi navegador, sin inventar otros: "+reading.natal.map(p=>p.name+" en "+p.sign).join(", ")+". Luna actual en "+reading.currentMoon.sign+". "+(reading.exactTime?reading.aspects.map(a=>a.name+" con "+a.target).join(", "):"Hora desconocida, sin aspectos precisos")+". Enfoque: "+scopes.find(s=>s.id===focus)?.label+". ¿Qué puedo observar y qué pequeño paso considerar?")}>Explorar lectura con mi acompañante →</button>}
      </div>
    </div>}
  </section>;
}
export default AstrologyPanel;
