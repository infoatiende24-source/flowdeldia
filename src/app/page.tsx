"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { ArrowRight, BookOpen, CalendarDays, Check, ChevronRight, Compass, Feather, Info, Moon, Settings2, ShieldCheck, Sparkles, X } from "lucide-react";
import ReflejoJournal from "@/components/reflejo/ReflejoJournal";
import "./pilot.css";

type Hemisphere = "north" | "south";
type ModuleId = "lunar" | "oracle" | "reflection" | "tarot";
type ProfileId = "personal" | "astrology" | "tarot" | "mindfulness";

interface Astronomy {
  source?: string;
  at?: string;
  timeZone?: string;
  localDate?: string;
  longitude?: number;
  phaseAngle?: number;
  illumination?: number;
  lastNewMoon?: string;
  scope?: string;
  accuracy?: string;
}

interface ActivityScore { name: string; emoji: string; score: number; description: string }
interface MoonData {
  phase: string; phaseEmoji: string; phaseIndex: number; illumination: number; sign: string;
  signEmoji: string; signElement: string; signThemes: string[]; age: number; energyScore: number;
  dailyAdvice: string; favorable: string[]; avoid: string[]; activities: ActivityScore[];
  dateStr: string; dayName: string; hemisphere: Hemisphere; season: string;
  astronomy?: Astronomy; symbolic?: boolean; symbolicDisclaimer?: string;
}
interface WeeklyDay extends MoonData { dayShort: string; isToday: boolean }
interface OracleMessage { id: string; role: "user" | "guide"; content: string; mode?: string }
interface Profile {
  id: ProfileId; label: string; name: string; description: string; accent: string;
  modules: ModuleId[]; voice: string; question: string;
}

const PROFILES: Profile[] = [
  { id: "personal", label: "El Reflejo", name: "El Reflejo", description: "Tu historia en evolución", accent: "#d4a24e", modules: ["lunar", "oracle", "reflection"], voice: "Cercana y evolutiva", question: "¿Qué merece mi atención hoy?" },
  { id: "astrology", label: "Astrología", name: "Ciclos conscientes", description: "Observa tus ritmos con claridad", accent: "#c5a5ff", modules: ["lunar", "oracle", "reflection"], voice: "Simbólica y práctica", question: "¿Cómo quiero relacionarme con mis prioridades hoy?" },
  { id: "tarot", label: "Tarot", name: "Arcanos y conciencia", description: "Las cartas como espejo de tu propia experiencia", accent: "#e5aa80", modules: ["tarot", "reflection", "oracle"], voice: "Reflexiva y abierta", question: "¿Qué perspectiva nueva puedo explorar?" },
  { id: "mindfulness", label: "Mindfulness", name: "Pausa consciente", description: "Un instante para estar aquí", accent: "#91c8ab", modules: ["reflection"], voice: "Serena y no directiva", question: "¿Qué noto ahora, sin intentar cambiarlo?" },
];
const MODULES: { id: ModuleId; name: string; detail: string }[] = [
  { id: "lunar", name: "Flujo lunar", detail: "Hoy y agenda semanal" },
  { id: "oracle", name: "Guía simbólica", detail: "Preguntas y orientación práctica" },
  { id: "reflection", name: "Reflexión y diario", detail: "Cinco dimensiones e historia local" },
  { id: "tarot", name: "Tarot evolutivo", detail: "Arquetipos elegidos conscientemente" },
];
const COLORS = [{ name: "Dorado", value: "#d4a24e" }, { name: "Lila", value: "#c5a5ff" }, { name: "Cobre", value: "#e5aa80" }, { name: "Verde", value: "#91c8ab" }];
const ZONES = ["Europe/Madrid", "Atlantic/Canary", "America/Mexico_City", "America/Bogota", "America/Buenos_Aires", "America/Santiago", "America/Sao_Paulo", "UTC"];
const ARCANOS = [
  { name: "El Mago", number: "I", glyph: "✧", theme: "Recursos e iniciativa", question: "¿Qué recurso que ya tengo puedo utilizar con más intención?" },
  { name: "La Fuerza", number: "VIII", glyph: "◇", theme: "Serenidad e integración", question: "¿Cómo puedo acompañar una emoción sin negarla ni dejar que decida por mí?" },
  { name: "El Ermitaño", number: "IX", glyph: "✦", theme: "Escucha y discernimiento", question: "¿Qué descubriría si me diera unos minutos antes de responder?" },
  { name: "La Templanza", number: "XIV", glyph: "≋", theme: "Equilibrio e intercambio", question: "¿Qué dos aspectos de mi vida necesitan encontrar un punto de encuentro?" },
  { name: "La Rueda", number: "X", glyph: "◉", theme: "Ciclo y transformación", question: "¿Qué está en mi mano y qué puedo dejar de intentar controlar?" },
  { name: "El Mundo", number: "XXI", glyph: "◎", theme: "Integración y cierre", question: "¿Qué aprendizaje de este ciclo merece que lo reconozca?" },
];

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`pilot-card ${className}`}>{children}</div>;
}

function distanceDate(astronomy?: Astronomy) {
  if (!astronomy?.at) return null;
  try {
    return new Intl.DateTimeFormat("es-ES", { dateStyle: "medium", timeStyle: "short", timeZone: astronomy.timeZone || "Europe/Madrid" }).format(new Date(astronomy.at));
  } catch {
    return null;
  }
}

function makeId(): string { return typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + String(Math.random()); }

export default function HomePage() {
  const [profile, setProfile] = useState<Profile>(PROFILES[0]);
  const [studio, setStudio] = useState(false);
  const [dateTimeZone, setDateTimeZone] = useState("Europe/Madrid");
  const [browserZone, setBrowserZone] = useState("Europe/Madrid");
  const [hemisphere, setHemisphere] = useState<Hemisphere>("north");
  const [moon, setMoon] = useState<MoonData | null>(null);
  const [week, setWeek] = useState<WeeklyDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retry, setRetry] = useState(0);
  const [messages, setMessages] = useState<OracleMessage[]>([]);
  const [question, setQuestion] = useState("");
  const [answerLoading, setAnswerLoading] = useState(false);
  const [oracleError, setOracleError] = useState("");
  const [selectedArcano, setSelectedArcano] = useState<(typeof ARCANOS)[number] | null>(null);
  const [reflectionPrompt, setReflectionPrompt] = useState("");
  const oracleAbort = useRef<AbortController | null>(null);
  const requestId = useRef(0);
  const dirtyReflection = useRef(false);

  useEffect(() => {
    try {
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Madrid";
      setBrowserZone(zone);
      setDateTimeZone(zone);
    } catch { /* Madrid is safe default for the pilot. */ }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError("");
    setMoon(null);
    setWeek([]);
    const query = new URLSearchParams({ hemisphere, timeZone: dateTimeZone });
    async function read() {
      try {
        const [dayRes, weekRes] = await Promise.all([
          fetch(`/api/lunar?${query}`, { cache: "no-store", signal: controller.signal }),
          fetch(`/api/weekly?${query}`, { cache: "no-store", signal: controller.signal }),
        ]);
        if (!dayRes.ok || !weekRes.ok) throw new Error("No disponible");
        const [day, list] = await Promise.all([dayRes.json(), weekRes.json()]);
        if (!day?.phase || !day?.sign || !Array.isArray(list)) throw new Error("Respuesta incompleta");
        if (!controller.signal.aborted) { setMoon(day); setWeek(list); }
      } catch {
        if (!controller.signal.aborted) setLoadError("No hemos podido recuperar el cálculo lunar. Puedes volver a intentarlo o continuar con tu reflexión.");
      } finally { if (!controller.signal.aborted) setLoading(false); }
    }
    void read();
    return () => controller.abort();
  }, [hemisphere, dateTimeZone, retry]);

  useEffect(() => () => oracleAbort.current?.abort(), []);

  const setPreset = (preset: Profile) => {
    if (preset.id === profile.id) return;
    if (dirtyReflection.current && !window.confirm("Hay una reflexión sin guardar. ¿Descartarla para cambiar de perfil de demostración?")) return;
    dirtyReflection.current = false;
    requestId.current++;
    oracleAbort.current?.abort();
    setAnswerLoading(false);
    setMessages([]);
    setQuestion("");
    setOracleError("");
    setSelectedArcano(null);
    setReflectionPrompt("");
    setProfile({ ...preset, modules: [...preset.modules] });
  };

  const enabled = (moduleId: ModuleId) => profile.modules.includes(moduleId);

  function toggleModule(id: ModuleId) {
    if (id === "reflection" && enabled("reflection") && dirtyReflection.current && !window.confirm("Hay una reflexión sin guardar. ¿Descartarla al ocultar este módulo?")) return;
    if (id === "reflection" && enabled("reflection")) dirtyReflection.current = false;
    setProfile(old => {
      const active = old.modules.includes(id);
      // A prototype with no modules would be empty; retain at least one service.
      if (active && old.modules.length === 1) return old;
      return { ...old, modules: active ? old.modules.filter(m => m !== id) : [...old.modules, id] };
    });
  }

  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function askGuide(e?: FormEvent) {
    e?.preventDefault();
    const text = question.trim();
    if (!text || answerLoading) return;
    const myRequest = ++requestId.current;
    oracleAbort.current?.abort();
    const controller = new AbortController();
    oracleAbort.current = controller;
    setMessages(old => [...old, { id: makeId(), role: "user", content: text }]);
    setQuestion("");
    setOracleError("");
    setAnswerLoading(true);
    try {
      const res = await fetch("/api/oracle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ question: text, hemisphere, timeZone: dateTimeZone, style: profile.id === "tarot" ? "tarot" : profile.id === "mindfulness" || !enabled("lunar") ? "mindfulness" : profile.id, mode: "guided" }),
      });
      const data = await res.json();
      if (!res.ok || typeof data.answer !== "string") throw new Error("No disponible");
      if (requestId.current === myRequest && !controller.signal.aborted) setMessages(old => [...old, { id: makeId(), role: "guide", content: data.answer, mode: data.mode }]);
    } catch {
      if (requestId.current === myRequest && !controller.signal.aborted) setOracleError("No se pudo preparar la orientación. Puedes intentarlo de nuevo, sin que esto tenga ningún significado astrológico.");
    } finally { if (requestId.current === myRequest) setAnswerLoading(false); }
  }

  function clearOracle() {
    requestId.current++;
    oracleAbort.current?.abort();
    setMessages([]);
    setAnswerLoading(false);
    setOracleError("");
    setQuestion("");
  }

  function reflectOn(text: string) {
    setReflectionPrompt(text);
    window.setTimeout(() => scrollTo("reflejo"), 30);
  }

  const name = profile.name.trim() || "Tu espacio";
  const nav = [
    ...(enabled("lunar") ? [{ name: "Hoy", id: "hoy" }, { name: "Semana", id: "semana" }] : []),
    ...(enabled("reflection") ? [{ name: "Explorar", id: "reflejo" }, { name: "Mi historia", id: "historia" }] : []),
    ...(enabled("oracle") ? [{ name: "Guía", id: "oraculo" }] : []),
    ...(enabled("tarot") ? [{ name: "Tarot", id: "tarot" }] : []),
  ];
  const firstModule = enabled("lunar") ? "hoy" : enabled("reflection") ? "reflejo" : enabled("tarot") ? "tarot" : "oraculo";
  const allZones = Array.from(new Set([browserZone, ...ZONES]));
  const moonTimestamp = distanceDate(moon?.astronomy);

  return (
    <div className="pilot-page" style={{ "--pilot-accent": profile.accent } as CSSProperties}>
      <header className="pilot-header">
        <div className="pilot-header-inner">
          <a className="pilot-logo" href="#inicio"><span className="pilot-logo-symbol"><Compass size={23} strokeWidth={1.4} /></span><span>{name}<small>{profile.id === "personal" ? "FLUJO DEL DÍA" : "DEMO PROFESIONAL"}</small></span></a>
          <nav aria-label="Navegación principal" className="pilot-nav">
            {nav.map(item => <a key={item.id} href={`#${item.id}`}>{item.name}</a>)}
          </nav>
          <button type="button" className="pilot-ghost pilot-config-btn" onClick={() => setStudio(s => !s)} aria-expanded={studio} aria-controls="studio"><Settings2 size={16}/> <span>Personalizar demo</span></button>
        </div>
      </header>

      {studio && <section id="studio" className="pilot-studio" aria-label="Configuración de demostración profesional">
        <div className="pilot-shell pilot-studio-inner">
          <div className="pilot-between"><div><p className="pilot-eyebrow">Laboratorio de demostración</p><h2>Un producto, diferentes identidades</h2><p className="pilot-muted">Perfiles ficticios para probar módulos y estilo. No son clientes reales ni una cuenta profesional; la configuración se aplica a esta sesión.</p></div><button className="pilot-icon-btn" onClick={() => setStudio(false)} aria-label="Cerrar personalización"><X /></button></div>
          <div className="pilot-presets">{PROFILES.map(p => <button key={p.id} type="button" className={`pilot-preset ${profile.id === p.id ? "pilot-selected" : ""}`} onClick={() => setPreset(p)} aria-pressed={profile.id === p.id}><span>{p.label}</span><small>{p.description}</small></button>)}</div>
          <div className="pilot-studio-grid">
            <label className="pilot-label">Nombre del espacio
              <input value={profile.name} maxLength={70} onChange={e => setProfile(old => ({ ...old, name: e.target.value }))} type="text" placeholder="Tu nombre profesional" className="pilot-input"/>
            </label>
            <div><p className="pilot-label">Color de identidad</p><div className="pilot-colors">{COLORS.map(c => <button key={c.value} type="button" className="pilot-color" onClick={() => setProfile(old => ({ ...old, accent: c.value }))} aria-label={c.name} aria-pressed={profile.accent === c.value} style={{ backgroundColor: c.value }}>{profile.accent === c.value && <Check size={18}/>}</button>)}</div></div>
            <div><p className="pilot-label">Voz y enfoque de la demo</p><p className="pilot-muted">{profile.voice}. Ejemplo orientativo; no imita una persona real ni supone IA personalizada.</p></div>
          </div>
          <div className="pilot-modules">{MODULES.map(m => <label key={m.id} className="pilot-module"><input type="checkbox" checked={enabled(m.id)} disabled={enabled(m.id) && profile.modules.length === 1} onChange={() => toggleModule(m.id)}/><span><b>{m.name}</b><small>{m.detail}</small></span></label>)}</div>
          <p className="pilot-fine"><ShieldCheck size={15}/> El diario de cada perfil de prueba se separa en este navegador. No se comparten reflexiones con profesionales.</p>
        </div>
      </section>}

      <main>
        <section id="inicio" className="pilot-hero pilot-hero-renewed">
          <div className="pilot-hero-atmosphere" aria-hidden="true"/>
          <div className="pilot-shell pilot-hero-inner">
            <div className="pilot-hero-copy">
              <p className="pilot-eyebrow"><span className="pilot-dot"/> {profile.id === "personal" ? "EL REFLEJO · TU ESPACIO DE AUTOCONOCIMIENTO" : "TU ESPACIO DE AUTOCONOCIMIENTO"}</p>
              <h1>{profile.id === "personal" ? <>Una IA que <em>no piensa por ti.</em></> : <>{name}<br/><em>{profile.description}</em></>}</h1>
              {profile.id === "personal" && <p className="pilot-manifesto">Te ayuda a descubrir cómo piensas<br className="pilot-desktop-break"/> cuando nadie piensa por ti.</p>}
              <p className="pilot-intro">{profile.id === "personal" ? "Un espacio para entender cómo vives, explorar lo que sientes y descubrir cómo evolucionas. La astrología simbólica, la reflexión y tu propia historia, conectadas en un mismo lugar." : "Una experiencia digital de autoconocimiento que acompaña sin dirigir y orienta sin condicionar."}</p>
              <div className="pilot-hero-actions"><button className="pilot-primary" onClick={() => scrollTo(firstModule)}>Comienza tu experiencia <ArrowRight size={18}/></button>{enabled("reflection") && <button className="pilot-ghost" onClick={() => scrollTo("historia")}><BookOpen size={17}/> Mi historia</button>}</div>
              <p className="pilot-fine"><ShieldCheck size={16}/> Tu historia es tuya. Tú decides qué guardar y qué borrar.</p>
              <p className="pilot-pilot-note">Versión de prueba · guía automática sin IA generativa · no introduzcas datos sensibles.</p>
            </div>
            <div className="pilot-hero-visual pilot-mirror" aria-hidden="true">
              <div className="pilot-starfield"/>
              <svg className="pilot-mirror-art" viewBox="0 0 480 480" fill="none">
                <defs>
                  <radialGradient id="mirror-glow"><stop stopColor="currentColor" stopOpacity=".4"/><stop offset="1" stopColor="currentColor" stopOpacity="0"/></radialGradient>
                  <radialGradient id="mirror-depth" cx=".35" cy=".22" r=".84"><stop stopColor="#352516"/><stop offset=".52" stopColor="#11100f"/><stop offset="1" stopColor="#080807"/></radialGradient>
                  <linearGradient id="mirror-rim" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff5ce"/><stop offset=".25" stopColor="currentColor"/><stop offset=".58" stopColor="#392718"/><stop offset=".82" stopColor="currentColor"/><stop offset="1" stopColor="#fff5ce"/></linearGradient>
                  <linearGradient id="mirror-water" x1="0" y1="0" x2="0" y2="1"><stop stopColor="currentColor" stopOpacity=".64"/><stop offset="1" stopColor="currentColor" stopOpacity="0"/></linearGradient>
                  <clipPath id="mirror-clip"><circle cx="240" cy="219" r="127"/></clipPath>
                </defs>
                <circle cx="240" cy="219" r="226" fill="url(#mirror-glow)" opacity=".48"/>
                <g className="pilot-orbital-motion" stroke="currentColor">
                  <circle cx="240" cy="219" r="200" strokeOpacity=".2" strokeDasharray="1 9"/>
                  <circle cx="240" cy="219" r="182" strokeOpacity=".24"/>
                  <ellipse cx="240" cy="219" rx="211" ry="76" transform="rotate(-35 240 219)" strokeOpacity=".32"/>
                  <ellipse cx="240" cy="219" rx="211" ry="76" transform="rotate(35 240 219)" strokeOpacity=".16"/>
                  <circle cx="240" cy="19" r="4" fill="currentColor"/>
                  <circle cx="440" cy="219" r="3" fill="currentColor"/>
                  <circle cx="58" cy="219" r="2" fill="currentColor"/>
                </g>
                <circle cx="240" cy="219" r="146" stroke="currentColor" strokeOpacity=".35"/>
                <circle cx="240" cy="219" r="132" stroke="url(#mirror-rim)" strokeWidth="1.5"/>
                <circle cx="240" cy="219" r="127" fill="url(#mirror-depth)"/>
                <g clipPath="url(#mirror-clip)">
                  <circle cx="240" cy="189" r="86" fill="url(#mirror-glow)" opacity=".6"/>
                  <path d="M240 129v120M180 189h120M198 147l84 84M198 231l84-84" stroke="currentColor" opacity=".32"/>
                  <path d="M240 147l8 34 34 8-34 8-8 34-8-34-34-8 34-8 8-34Z" fill="#fff1cb" stroke="currentColor" strokeWidth="1.5"/>
                  <path d="M108 253h264" stroke="url(#mirror-rim)" strokeWidth="1.4"/>
                  <g stroke="url(#mirror-water)" strokeWidth="1.5" strokeLinecap="round">
                    <path d="M156 264h168M171 275h138M190 288h100M176 300h128M201 316h78M221 331h38"/>
                  </g>
                  <path d="M240 256v83" stroke="url(#mirror-water)" strokeWidth="2"/>
                  <g fill="#e9d8b5" opacity=".7"><circle cx="187" cy="130" r="1.5"/><circle cx="292" cy="143" r="1"/><circle cx="329" cy="181" r="1.5"/><circle cx="150" cy="203" r="1"/><circle cx="265" cy="110" r="1"/><circle cx="317" cy="219" r="1"/><circle cx="166" cy="164" r="1"/></g>
                </g>
                <path d="M240 50v20M71 219h20M389 219h20M240 368v20" stroke="currentColor" opacity=".65"/>
                <circle cx="240" cy="87" r="3" fill="#fff2d6" className="pilot-mirror-spark"/>
              </svg>
              <div className="pilot-mirror-label"><span>OBSERVA</span><i/> <span>COMPRENDE</span><i/> <span>EVOLUCIONA</span></div>
              <div className="pilot-mirror-caption">No se trata de predecir tu vida.<br/><em>Se trata de aprender a vivirla.</em></div>
            </div>
          </div>
        </section>

        <section className="pilot-shell pilot-benefits" aria-label="Qué encontrarás y qué te aporta">
          <div className="pilot-benefits-heading"><p className="pilot-eyebrow">MÁS QUE UNA LECTURA DIARIA</p><h2>Un viaje que empieza hoy.<br/><em>Y cobra sentido con el tiempo.</em></h2></div>
          <div className="pilot-pathway pilot-benefit-grid">
            {enabled("lunar") && <a href="#hoy"><span><Moon size={23}/></span><div><b>Encuentra claridad para tu día</b><small>Explora tus ciclos lunares y utiliza su simbolismo para decidir qué merece tu atención.</small></div><ChevronRight size={17}/></a>}
            {enabled("reflection") && <a href="#reflejo"><span><Feather size={23}/></span><div><b>Conócete sin juzgarte</b><small>Observa emociones, decisiones y experiencias desde cinco dimensiones de tu vida.</small></div><ChevronRight size={17}/></a>}
            {enabled("reflection") && <a href="#historia"><span><BookOpen size={23}/></span><div><b>Conserva tu propia evolución</b><small>Guarda lo que quieras recordar. Vuelve a tus reflexiones y descubre cómo has cambiado.</small></div><ChevronRight size={17}/></a>}
            {enabled("oracle") && <a href="#oraculo"><span><Compass size={23}/></span><div><b>Mira desde otra perspectiva</b><small>Plantea una inquietud y explórala con preguntas y orientación simbólica, sin respuestas impuestas.</small></div><ChevronRight size={17}/></a>}
            {enabled("tarot") && <a href="#tarot"><span><Sparkles size={23}/></span><div><b>Descubre el simbolismo del tarot</b><small>Explora arquetipos como un espejo de tu propia experiencia, no como una predicción.</small></div><ChevronRight size={17}/></a>}
          </div>
          {enabled("reflection") && <div className="pilot-history-promise"><div className="pilot-history-timeline" aria-hidden="true"><span><i/>HOY</span><span><i/>2027</span><span><i/>2028</span><span><i/>Y MÁS ALLÁ</span></div><p><strong>Tu vida no empieza de cero cada mañana.</strong> Con cada reflexión que decidas guardar, puedes construir una memoria de tu propio camino. En esta demo, el diario se conserva solo en este navegador; no hay una cuenta ni memoria de IA entre dispositivos.</p></div>}
        </section>

        {enabled("lunar") && <section className="pilot-section pilot-shell" id="hoy">
          <div className="pilot-section-heading"><div><p className="pilot-eyebrow"><Moon size={16}/> FLUJO DEL DÍA</p><h2>Tu punto de partida</h2><p className="pilot-muted">Comprende el momento antes de decidir cómo quieres vivirlo.</p></div></div>
          <Card className="pilot-location">
            <div><b>Tu contexto temporal</b><small>La estación y la apariencia de la fase cambian con el hemisferio; el signo lunar tropical no cambia por ello.</small></div>
            <label className="pilot-label">Zona horaria<select className="pilot-input" value={dateTimeZone} onChange={e => setDateTimeZone(e.target.value)}>{allZones.map(z => <option key={z} value={z}>{z.replace(/_/g, " ")}</option>)}</select></label>
            <div className="pilot-segment" aria-label="Hemisferio">{(["north","south"] as const).map(h=><button type="button" key={h} aria-pressed={hemisphere===h} onClick={()=>setHemisphere(h)} className={hemisphere===h?"pilot-selected":""}>{h==="north"?"Norte":"Sur"}</button>)}</div>
          </Card>

          {loading && <Card><p role="status" className="pilot-muted">Calculando la Luna para tu zona horaria…</p></Card>}
          {loadError && <Card><p role="alert">{loadError}</p><button className="pilot-ghost" onClick={()=>setRetry(x=>x+1)}>Reintentar</button></Card>}
          {!loading && moon && <>
            <div className="pilot-today-grid">
              <Card className="pilot-moon-card">
                <p className="pilot-eyebrow">{moon.dayName || "HOY"} · {moon.dateStr}</p>
                <div className="pilot-moon-icon" aria-hidden="true">{moon.phaseEmoji}</div>
                <p className="pilot-label">Fase lunar</p><h3>{moon.phase}</h3>
                <p className="pilot-moon-sign">{moon.signEmoji} Luna en {moon.sign}</p>
                <div className="pilot-metrics"><span><b>{Number.isFinite(moon.illumination) ? Math.round(moon.illumination) : "—"}%</b><small>Iluminación</small></span><span><b>{moon.signElement}</b><small>Elemento simbólico</small></span><span><b>{moon.season}</b><small>Estación</small></span></div>
                {moonTimestamp && <p className="pilot-fine">Instante calculado: {moonTimestamp} · {moon.astronomy?.timeZone}</p>}
              </Card>
              <Card className="pilot-symbolic-card"><p className="pilot-eyebrow"><Sparkles size={16}/> LECTURA SIMBÓLICA</p><div className="pilot-tags">{moon.signThemes?.slice(0,4).map(t=><span key={t}>{t}</span>)}</div><h3>Una invitación, no una predicción.</h3><p>{moon.dailyAdvice}</p>
                <p className="pilot-fine">El cálculo astronómico es distinto de su interpretación. Las puntuaciones y sugerencias son recursos de reflexión, no mediciones, probabilidades ni instrucciones para decisiones económicas o de salud.</p>
                {enabled("reflection") && <button className="pilot-ghost" onClick={()=>reflectOn(`Referencia de hoy (${moon.dateStr}): ${moon.phase}, Luna en ${moon.sign}. ${moon.astronomy?.at ? "Cálculo: " + moon.astronomy.at + "." : ""} ¿Qué quiero observar de mi experiencia?`)}>Llevar a mi reflexión <ArrowRight size={16}/></button>}
              </Card>
            </div>
            <Card className="pilot-data-detail">
              <details><summary><Info size={16}/> Sobre los datos astronómicos y sus límites</summary><p>Motor: {moon.astronomy?.source || "Cálculo lunar"}. {moon.astronomy?.scope || "Cálculo lunar general, no carta natal individual."}</p>
              {typeof moon.astronomy?.longitude === "number" && <p>Longitud eclíptica lunar: {moon.astronomy.longitude.toFixed(2)}°.</p>}
              {typeof moon.astronomy?.phaseAngle === "number" && <p>Ángulo de fase: {moon.astronomy.phaseAngle.toFixed(2)}°.</p>}
              {moon.astronomy?.accuracy && <p>{moon.astronomy.accuracy}</p>}<p>Sin hora y lugar de nacimiento no se calculan Ascendente, casas ni tránsitos natales. No se atribuye causalidad a los acontecimientos personales.</p></details>
            </Card>
            <div className="pilot-reflection-grid">{([{title:"Temas a explorar",items:moon.favorable},{title:"Preguntas de cuidado",items:moon.avoid}]).map(group=><Card key={group.title}><h3>{group.title}</h3><ul className="pilot-list">{group.items?.map((t,i)=><li key={i}><span>·</span> {t}</li>)}</ul><p className="pilot-fine">Propuestas simbólicas que puedes tomar o dejar.</p></Card>)}</div>
            <Card><div className="pilot-between"><div><h3>Termómetro simbólico</h3><p className="pilot-muted">Temas del día · 1 a 10 como recurso visual, no indicador de éxito.</p></div></div><div className="pilot-activity-grid">{moon.activities?.map(a=><div className="pilot-activity" key={a.name}><div><span>{a.emoji}</span> <b>{a.name}</b><small>{a.score}/10</small></div><div className="pilot-meter"><span style={{width: `${Math.max(0,Math.min(10,a.score))*10}%`}}/></div><p>{a.description}</p></div>)}</div></Card>
          </>}
          <div id="semana" className="pilot-section-anchor pilot-week">
            <div className="pilot-section-heading"><div><p className="pilot-eyebrow"><CalendarDays size={16}/> AGENDA SEMANAL</p><h2>Observa el ciclo</h2><p className="pilot-muted">Una perspectiva simbólica de la semana actual en tu zona.</p></div></div>
            {week.length > 0 ? <div className="pilot-week-grid">{week.map((d,i)=><Card key={d.astronomy?.localDate || `${d.dateStr}-${i}`} className={d.isToday ? "pilot-week-today" : ""}><small>{d.isToday ? "HOY · " : ""}{d.dayShort || d.dayName}</small><div className="pilot-week-phase" aria-hidden="true">{d.phaseEmoji}</div><b>{d.signEmoji} {d.sign}</b><p>{d.phase}</p><small>{d.dateStr}</small><span className="pilot-week-score">{d.energyScore}/10 <small>simbólico</small></span></Card>)}</div> : <Card><p className="pilot-muted">{loading ? "Calculando la semana..." : "La semana no está disponible en este momento."}</p></Card>}
          </div>
        </section>}

        {enabled("oracle") && <section id="oraculo" className="pilot-shell pilot-section"><div className="pilot-section-heading"><div><p className="pilot-eyebrow"><Sparkles size={16}/> GUÍA SIMBÓLICA</p><h2>Una pregunta para abrir perspectiva</h2><p className="pilot-muted">Una orientación guiada de demostración, no una consulta humana ni una predicción. Esta versión no llama a un proveedor de IA.</p></div></div>
          <Card><div className="pilot-between"><h3>¿Qué quieres explorar?</h3><button className="pilot-ghost" onClick={clearOracle}>Limpiar conversación</button></div>
          <div className="pilot-suggestions">{[profile.question,"¿Qué pequeño paso puedo dar hoy?","¿Cómo puedo afrontar una conversación con calma?"].map(q=><button key={q} className="pilot-chip" onClick={()=>setQuestion(q)}>{q}</button>)}</div>
          {messages.length > 0 && <div className="pilot-chat" aria-live="polite">{messages.map(m=><div className={`pilot-message ${m.role==="user"?"pilot-message-user":""}`} key={m.id}><small>{m.role==="user"?"TU PREGUNTA":m.mode==="ai"?"ORIENTACIÓN IA":"GUÍA SIMBÓLICA AUTOMÁTICA"}</small><p>{m.content}</p>{m.role==="guide" && enabled("reflection") && <button className="pilot-text-btn" onClick={()=>reflectOn("¿Qué me sugiere esta orientación y qué elegiría por mí mismo?")}>Explorar en El Reflejo <ArrowRight size={14}/></button>}</div>)}</div>}
          {oracleError && <p role="alert" className="pilot-error">{oracleError}</p>}
          <form onSubmit={askGuide} className="pilot-oracle-form"><label className="pilot-label" htmlFor="question">Escribe una pregunta breve</label><textarea className="pilot-input" rows={3} id="question" maxLength={500} value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Por ejemplo, ¿qué quiero cuidar en esta situación?"/><p className="pilot-fine"><ShieldCheck size={15}/> Al enviar, la pregunta pasa al servidor de esta demo para generar una guía; no se guarda en tu diario. No escribas datos de clientes, salud o intimidad.</p><button className="pilot-primary" type="submit" disabled={!question.trim()||answerLoading}>{answerLoading?"Preparando orientación…":"Explorar mi pregunta"} <ArrowRight size={16}/></button></form></Card>
        </section>}

        {enabled("tarot") && <section id="tarot" className="pilot-shell pilot-section"><div className="pilot-section-heading"><div><p className="pilot-eyebrow"><Sparkles size={16}/> MÓDULO DE TAROT</p><h2>Un arcano como espejo</h2><p className="pilot-muted">Elige conscientemente un arquetipo y una pregunta. No es una tirada aleatoria, ni una predicción o una certeza sobre otra persona.</p></div></div>
          <div className="pilot-tarot-grid">{ARCANOS.map(a=><button key={a.name} className={`pilot-tarot-card ${selectedArcano?.name===a.name?"pilot-selected":""}`} aria-pressed={selectedArcano?.name===a.name} onClick={()=>setSelectedArcano(a)}><small>{a.number}</small><span aria-hidden="true">{a.glyph}</span><b>{a.name}</b><small>{a.theme}</small></button>)}</div>
          {selectedArcano && <Card><p className="pilot-eyebrow">SELECCIÓN INTENCIONADA · {selectedArcano.name}</p><h3>{selectedArcano.question}</h3>{enabled("reflection")&&<button className="pilot-ghost" onClick={()=>reflectOn(selectedArcano.question)}>Llevar a mi reflexión <ArrowRight size={16}/></button>}</Card>}
        </section>}

        {enabled("reflection") && <section className="pilot-shell pilot-section" aria-label="Reflexión e historia personal"><ReflejoJournal key={profile.id} scopeId={profile.id} onDirtyChange={(dirty) => { dirtyReflection.current = dirty; }} brandName={name} dateLabel={moon?.dateStr} initialPrompt={reflectionPrompt || undefined}/></section>}

        <section className="pilot-shell pilot-section" id="profesional"><Card className="pilot-professional"><p className="pilot-eyebrow">PARA PROFESIONALES · DEMOSTRACIÓN</p><h2>Tu conocimiento. Tu identidad.</h2><p>Una misma base para crear experiencias con tu propio nombre, metodología y módulos. Cambia el perfil de demostración y observa cómo podría adaptarse a astrología, tarot o mindfulness.</p><button className="pilot-primary" onClick={()=>{setStudio(true);window.scrollTo({top:0,behavior:"smooth"});}}>Abrir laboratorio de personalización <Settings2 size={17}/></button><p className="pilot-fine">No es aún una plataforma multiusuario ni una suscripción. Los perfiles son ficticios, no profesionales reales. En producción serán necesarios seguridad, consentimiento, contratos y costes validados.</p></Card></section>
      </main>
      <footer className="pilot-footer"><div className="pilot-shell pilot-between"><div><b>{name}</b><p>Un espacio para volver a ti · piloto de producto</p></div>{profile.id==="personal"?<a href="https://tonireal.vercel.app/" target="_blank" rel="noopener noreferrer">Creado por Toni Real ↗</a>:<span>Identidad de demostración · sin contacto asociado</span>}</div><div className="pilot-shell pilot-fine">Herramienta de reflexión; no sustituye tu criterio, ni asesoramiento médico, psicológico, legal o financiero.</div></footer>
    </div>
  );
}
