"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import ReactMarkdown from "react-markdown";
import { ArrowRight, BookOpen, CalendarDays, Check, ChevronRight, Compass, Feather, Info, Moon, Settings2, ShieldCheck, Sparkles, X } from "lucide-react";
import ReflejoJournal from "@/components/reflejo/ReflejoJournal";
import AstrologyPanel from "@/components/pilot/AstrologyPanel";
import TarotPanel from "@/components/pilot/TarotPanel";
import { DIMENSIONS, journalStorageKey, parseJournal, type JournalEntry } from "@/lib/reflejo-journal";
import { LOCAL_MODEL_NAME, LOCAL_MODEL_F16, LOCAL_MODEL_F32, localSafety, localMessages } from "@/lib/reflejo-local";
import type { WebWorkerMLCEngine } from "@mlc-ai/web-llm";
import "./pilot.css";

type Hemisphere = "north" | "south";
type ModuleId = "lunar" | "oracle" | "reflection" | "tarot";
type WorkspaceView = "astrologia" | "tarot" | "reflejo" | "oraculo";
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
interface OracleMessage { id: string; role: "user" | "guide"; content: string; mode?: "ai" | "guided" | "local"; disclaimer?: string; model?: string }
interface OracleCapabilities { aiAvailable: boolean; pilotCodeRequired: boolean; model?: string; provider?: string }
interface SelectedMemory { date: string; text: string; id: string; updatedAt: string }
function memoryExcerpt(entry: JournalEntry): string {
  return [entry.situation, ...DIMENSIONS.filter(d => entry.answers[d.key].trim()).map(d => d.name + ": " + entry.answers[d.key])].filter(Boolean).join("\n").slice(0,1200);
}
function displayMemoryDate(date: string): string {
  return new Date(date).toLocaleDateString("es-ES", {dateStyle:"long"});
}
interface Profile {
  id: ProfileId; label: string; name: string; description: string; accent: string;
  modules: ModuleId[]; voice: string; question: string;
}

const PROFILES: Profile[] = [
  { id: "personal", label: "El Reflejo", name: "El Reflejo", description: "Tu historia en evolución", accent: "#d4a24e", modules: ["lunar", "oracle", "reflection", "tarot"], voice: "Cercana y evolutiva", question: "¿Qué merece mi atención hoy?" },
  { id: "astrology", label: "Astrología", name: "Ciclos conscientes", description: "Observa tus ritmos con claridad", accent: "#c5a5ff", modules: ["lunar", "oracle", "reflection"], voice: "Simbólica y práctica", question: "¿Cómo quiero relacionarme con mis prioridades hoy?" },
  { id: "tarot", label: "Tarot", name: "Arcanos y conciencia", description: "Las cartas como espejo de tu propia experiencia", accent: "#e5aa80", modules: ["tarot", "reflection", "oracle"], voice: "Reflexiva y abierta", question: "¿Qué perspectiva nueva puedo explorar?" },
  { id: "mindfulness", label: "Mindfulness", name: "Pausa consciente", description: "Un instante para estar aquí", accent: "#91c8ab", modules: ["reflection", "oracle"], voice: "Serena y no directiva", question: "¿Qué noto ahora, sin intentar cambiarlo?" },
];
const MODULES: { id: ModuleId; name: string; detail: string }[] = [
  { id: "lunar", name: "Flujo lunar", detail: "Hoy y agenda semanal" },
  { id: "oracle", name: "Guía simbólica", detail: "Preguntas y orientación práctica" },
  { id: "reflection", name: "Reflexión y diario", detail: "Cinco dimensiones e historia local" },
  { id: "tarot", name: "Tarot evolutivo", detail: "78 arcanos · Tarot del Aprendiz" },
];
const COLORS = [{ name: "Dorado", value: "#d4a24e" }, { name: "Lila", value: "#c5a5ff" }, { name: "Cobre", value: "#e5aa80" }, { name: "Verde", value: "#91c8ab" }];
const ZONES = ["Europe/Madrid", "Atlantic/Canary", "America/Mexico_City", "America/Bogota", "America/Buenos_Aires", "America/Santiago", "America/Sao_Paulo", "UTC"];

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
  const latestAnswerRef = useRef<HTMLDivElement>(null);
  const lastScrolledAnswer = useRef("");
  const [question, setQuestion] = useState("");
  const [questionStyle,setQuestionStyle]=useState<"astrology"|"tarot"|null>(null);
  const [answerLoading, setAnswerLoading] = useState(false);
  const [oracleError, setOracleError] = useState("");
  const [oracleMode, setOracleMode] = useState<"guided" | "ai" | "local">("guided");
  const [capabilities, setCapabilities] = useState<OracleCapabilities | null>(null);
  const [capabilityError, setCapabilityError] = useState(false);
  const [localSupported, setLocalSupported] = useState(false);
  const [localProgress, setLocalProgress] = useState("");
  const [localReady, setLocalReady] = useState(false);
  const localWorker = useRef<Worker | null>(null);
  const localEngine = useRef<WebWorkerMLCEngine | null>(null);
  const localModel = useRef(LOCAL_MODEL_F16);
  const [capabilityRetry, setCapabilityRetry] = useState(0);
  const [aiConsent, setAiConsent] = useState(false);
  const [includeSymbolicTrend,setIncludeSymbolicTrend]=useState(true);
  const [pilotCode, setPilotCode] = useState("");
  const [pilotCodePrepared,setPilotCodePrepared]=useState(false);
  const [includeHistory, setIncludeHistory] = useState(false);
  const [memoryEntries, setMemoryEntries] = useState<JournalEntry[] | null>(null);
  const [selectedMemories, setSelectedMemories] = useState<SelectedMemory[]>([]);
  const [memoryError, setMemoryError] = useState("");
  const [workspaceView, setWorkspaceView] = useState<WorkspaceView>("astrologia");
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

  useEffect(() => {
    const gpu=(navigator as unknown as {gpu?:{requestAdapter:()=>Promise<unknown>}}).gpu;
    if(gpu) void gpu.requestAdapter().then(a=>setLocalSupported(Boolean(a))).catch(()=>setLocalSupported(false));
    return ()=>{oracleAbort.current?.abort();localWorker.current?.terminate();};
  }, []);
  function clearLocalEngine(){
    localWorker.current?.terminate();localWorker.current=null;localEngine.current=null;setLocalReady(false);setLocalProgress("");
  }
  async function localAnswer(text:string,style:string,history:{role:"user"|"assistant",content:string}[],memories:{date:string,text:string}[],reqId:number){
    const caution=localSafety(text,history,memories);
    if(caution)return {answer:caution,mode:"guided" as const,disclaimer:"Orientación de seguridad automática, sin IA."};
    if(!localSupported)throw new Error("Tu navegador o dispositivo no dispone de WebGPU compatible. Puedes usar la guía automática.");
    const messages=localMessages(text,style,moon,history,memories,includeSymbolicTrend);
    if(!localEngine.current){
      const gpu=(navigator as unknown as {gpu:{requestAdapter:()=>Promise<{features:{has:(name:string)=>boolean}}|null>}}).gpu;
      const adapter=await gpu.requestAdapter();
      if(!adapter)throw new Error("WebGPU no está disponible.");
      localModel.current=adapter.features.has("shader-f16")?LOCAL_MODEL_F16:LOCAL_MODEL_F32;
      const {CreateWebWorkerMLCEngine}=await import("@mlc-ai/web-llm");
      if(reqId!==requestId.current)throw Error("cancelado");
      const worker=new Worker(new URL("../lib/reflejo-local-worker.ts",import.meta.url),{type:"module"});
      localWorker.current=worker;
      setLocalProgress("Preparando descarga del modelo local…");
      try{
        const engine=await CreateWebWorkerMLCEngine(worker,localModel.current,{
          initProgressCallback:p=>{if(reqId===requestId.current)setLocalProgress("Cargando modelo local: "+Math.round(p.progress*100)+" %");}
        });
        if(reqId!==requestId.current){worker.terminate();throw Error("cancelado");}
        localEngine.current=engine;setLocalReady(true);
      }catch{worker.terminate();localWorker.current=null;localEngine.current=null;throw new Error("No se pudo cargar el modelo local. Comprueba la conexión, el espacio y la compatibilidad WebGPU.");}
    }
    const engine=localEngine.current;
    if(!engine)throw Error("Modelo no disponible");
    // Reserve room for formatting and the response inside the model's 4K context.
    const tokens=await engine.tokenize(messages.map(m=>m.content).join("\n"),localModel.current);
    if(tokens.length>3100)throw new Error("Demasiado contexto para el modelo local. Elige menos reflexiones o mensajes.");
    setLocalProgress("La IA está generando la respuesta en tu dispositivo…");
    const result=await engine.chat.completions.create({messages,temperature:0.55,max_tokens:440,stream:false});
    const choice=result.choices[0];
    const answer=choice?.message?.content?.trim();
    if(!answer||choice?.finish_reason!=="stop")throw new Error("La IA local no terminó una respuesta completa. Prueba con una pregunta más breve.");
    await engine.resetChat();
    return {answer,mode:"local" as const,model:LOCAL_MODEL_NAME,disclaimer:"IA generativa ejecutada en este navegador. Modelo experimental pequeño; puede equivocarse. No predice acontecimientos ni sustituye tu criterio."};
  }
  useEffect(() => {
    const controller = new AbortController();
    setCapabilityError(false);
    async function readCapabilities() {
      try {
        const res = await fetch("/api/oracle", { cache: "no-store", signal: controller.signal });
        const value = await res.json();
        if (!res.ok || typeof value.aiAvailable !== "boolean" || typeof value.pilotCodeRequired !== "boolean") throw new Error("No disponible");
        if (!controller.signal.aborted) setCapabilities(value);
      } catch {
        if (!controller.signal.aborted) { setCapabilities(null); setCapabilityError(true); }
      }
    }
    void readCapabilities();
    return () => controller.abort();
  }, [capabilityRetry]);

  function resetAIChoices(keepCode=false) {
    setAiConsent(false);
    if(!keepCode){setPilotCode("");setPilotCodePrepared(false);}
    setIncludeHistory(false);
    setMemoryEntries(null);
    setSelectedMemories([]);
    setMemoryError("");
  }

  function selectOracleMode(mode: "guided" | "ai" | "local") {
    if (answerLoading || mode === oracleMode) return;
    setOracleMode(mode);
    setOracleError("");
    resetAIChoices();
  }

  function loadMemoryChoices() {
    setMemoryError("");
    try {
      setMemoryEntries(parseJournal(window.localStorage.getItem(journalStorageKey(profile.id))));
      setSelectedMemories([]);
      setAiConsent(false);
    } catch { setMemoryError("No se pudo acceder al diario local. No se ha compartido ningún dato."); }
  }

  function toggleMemory(entry: JournalEntry) {
    setAiConsent(false);
    setSelectedMemories(old => old.some(m => m.id === entry.id) ? old.filter(m => m.id !== entry.id) : old.length >= 3 ? old : [...old, {id:entry.id, date:entry.createdAt.slice(0,10), text:memoryExcerpt(entry), updatedAt:entry.updatedAt}]);
  }

  const setPreset = (preset: Profile) => {
    if (preset.id === profile.id) return;
    if (dirtyReflection.current && !window.confirm("Hay una reflexión sin guardar. ¿Descartarla para cambiar de perfil de demostración?")) return;
    dirtyReflection.current = false;
    requestId.current++;
    oracleAbort.current?.abort();
    setAnswerLoading(false);
    setMessages([]);
    setQuestion("");
    setQuestionStyle(null);
    setOracleError("");
    setOracleMode("guided");
    clearLocalEngine();
    resetAIChoices();
    setWorkspaceView(preset.modules.includes("lunar")?"astrologia":preset.modules.includes("tarot")?"tarot":preset.modules.includes("reflection")?"reflejo":"oraculo");
    setReflectionPrompt("");
    setProfile({ ...preset, modules: [...preset.modules] });
  };

  const enabled = (moduleId: ModuleId) => profile.modules.includes(moduleId);

  function toggleModule(id: ModuleId) {
    if (profile.modules.length === 1 && enabled(id)) return;
    if (id === "oracle" && enabled("oracle")) { clearOracle(); setOracleMode("guided"); }
    if (id === "reflection" && enabled("reflection") && dirtyReflection.current && !window.confirm("Hay una reflexión sin guardar. ¿Descartarla al ocultar este módulo?")) return;
    if (id === "reflection" && enabled("reflection")) { dirtyReflection.current = false; setSelectedMemories([]); setMemoryEntries(null); setAiConsent(false); }
    setProfile(old => {
      const active = old.modules.includes(id);
      // A prototype with no modules would be empty; retain at least one service.
      if (active && old.modules.length === 1) return old;
      return { ...old, modules: active ? old.modules.filter(m => m !== id) : [...old.modules, id] };
    });
  }

  function viewOf(id:string):WorkspaceView|null {
    if(["astrologia","hoy","semana"].includes(id))return "astrologia";
    if(id==="tarot")return "tarot";
    if(id==="reflejo"||id==="historia")return "reflejo";
    if(id==="oraculo")return "oraculo";
    return null;
  }
  function scrollTo(id:string){
    const view=viewOf(id);
    if(view)setWorkspaceView(view);
    if(window.location.hash!=="#"+id)window.history.replaceState(null,"","#"+id);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      document.getElementById(id)?.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
    }));
  }
  useEffect(()=>{
    const sync=()=>{
      const id=window.location.hash.slice(1);
      const view=viewOf(id);
      if(view){setWorkspaceView(view);requestAnimationFrame(()=>requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({block:"start"})));}
    };
    sync();window.addEventListener("hashchange",sync);return()=>window.removeEventListener("hashchange",sync);
  },[]);
  const workspaceViews:WorkspaceView[]=[
    ...(enabled("lunar")?["astrologia" as const]:[]),
    ...(enabled("tarot")?["tarot" as const]:[]),
    ...(enabled("reflection")?["reflejo" as const]:[]),
    ...(enabled("oracle")?["oraculo" as const]:[])
  ];
  const activeView=workspaceViews.includes(workspaceView)?workspaceView:workspaceViews[0];
  const sendBlockedReason = answerLoading ? "" : !question.trim() ? "Escribe primero tu pregunta." : oracleMode==="ai"&&!capabilities?.aiAvailable ? "La IA no está disponible en este momento." : oracleMode==="ai"&&capabilities?.pilotCodeRequired&&(!pilotCode.trim()||!pilotCodePrepared) ? "Introduce el código privado y pulsa «Usar este código»." : oracleMode==="local"&&!localSupported ? "Este navegador no dispone de WebGPU." : oracleMode!=="guided"&&!aiConsent ? "Marca la autorización de esta consulta para activar el botón." : "";
  const latestQuestionAnswered=messages.at(-1)?.role==="guide"&&messages.at(-2)?.role==="user"&&messages.at(-2)?.content===question.trim();
  useEffect(()=>{
    const last=messages.at(-1);
    if(activeView!=="oraculo"||last?.role!=="guide"||lastScrolledAnswer.current===last.id)return;
    const node=latestAnswerRef.current;
    if(!node)return;
    lastScrolledAnswer.current=last.id;
    node.focus({preventScroll:true});
    node.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
  },[messages,activeView]);

  async function askGuide() {
    const text = question.trim();
    if (!text || answerLoading) return;
    const useAI = oracleMode === "ai" || oracleMode === "local";
    const useLocal = oracleMode === "local";
    if (useAI && !aiConsent) return;
    if(oracleMode==="ai"&&(!capabilities?.aiAvailable||(capabilities.pilotCodeRequired&&(!pilotCode.trim()||!pilotCodePrepared))))return;
    if(useLocal&&!localSupported)return;
    if (useAI && selectedMemories.length) {
      try {
        const latest = parseJournal(window.localStorage.getItem(journalStorageKey(profile.id)));
        if (selectedMemories.some(m => !latest.some(e => e.id === m.id && e.updatedAt === m.updatedAt))) {
          setMemoryError("Alguna reflexión seleccionada ha cambiado. Vuelve a abrir el diario y revisa los extractos antes de enviar.");
          setAiConsent(false);
          return;
        }
      } catch { setMemoryError("No se pudo verificar el diario local. No se ha enviado nada."); setAiConsent(false); return; }
    }
    const selectedHistory = useAI && includeHistory ? messages.slice(-6).map(m => ({role:m.role === "user" ? ("user" as const) : ("assistant" as const), content:m.content.slice(0,1000)})) : undefined;
    const memories = useAI ? selectedMemories.filter(m => m.text.trim()).map(({date,text}) => ({date,text:text.slice(0,1200)})) : undefined;
    const myRequest = ++requestId.current;
    oracleAbort.current?.abort();
    const controller = new AbortController();
    oracleAbort.current = controller;
    setOracleError("");
    setAiConsent(false);
    setAnswerLoading(true);
    try {
      if(useLocal){
        const style=questionStyle??(profile.id==="tarot"?"tarot":profile.id==="mindfulness"||!enabled("lunar")?"mindfulness":profile.id);
        const data=await localAnswer(text,style,selectedHistory??[],memories??[],myRequest);
        if(requestId.current===myRequest&&!controller.signal.aborted){
          setMessages(old=>[...old,{id:makeId(),role:"user",content:text},{id:makeId(),role:"guide",content:data.answer,mode:data.mode,model:"model" in data?data.model:undefined,disclaimer:data.disclaimer}]);
        }
        return;
      }
      const res = await fetch("/api/oracle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ question: text, hemisphere, timeZone: dateTimeZone, style: questionStyle??(profile.id === "tarot" ? "tarot" : profile.id === "mindfulness" || !enabled("lunar") ? "mindfulness" : profile.id), mode: useAI ? "ai" : "guided", ...(useAI ? { includeSymbolicTrend, consent:true, ...(pilotCode.trim() ? {pilotCode:pilotCode.trim()} : {}), ...(selectedHistory?.length ? {history:selectedHistory} : {}), ...(memories?.length ? {memories} : {}) } : {}) }),
      });
      const data = await res.json();
      if (!res.ok || typeof data.answer !== "string" || (data.mode !== "guided" && data.mode !== "ai")) {
        const safeMessage = typeof data.error === "string" && data.error.length <= 280 && [400,403,413,429,503].includes(res.status) ? data.error : "No disponible";
        if(oracleMode==="ai"&&typeof data.error==="string"&&data.error.startsWith("Código de acceso"))setPilotCodePrepared(false);
        throw new Error(safeMessage);
      }
      if (requestId.current === myRequest && !controller.signal.aborted) {
        setMessages(old => [...old, { id:makeId(), role:"user", content:text }, { id: makeId(), role: "guide", content: data.answer, mode: data.mode, disclaimer: typeof data.disclaimer === "string" ? data.disclaimer : undefined, model: data.mode === "ai" && typeof data.model === "string" ? data.model : undefined }]);
        if (useAI && data.mode !== "ai") setOracleError("La IA no ha respondido en esta petición. Se muestra una guía automática, no generativa.");
      }
    } catch (error) {
      if (requestId.current === myRequest && !controller.signal.aborted) setOracleError(useLocal ? (error instanceof Error ? error.message + " Tu pregunta sigue aquí." : "No se pudo completar la IA local.") : useAI ? (error instanceof Error && error.message !== "No disponible" && error.message.length <= 280 && /^(Antes de usar|Código de acceso|Para proteger|Historial de conversación|Selecciona hasta|Límite temporal|La IA |Se ha alcanzado|Consulta demasiado|Máximo)/.test(error.message) ? error.message + " Tu pregunta sigue aquí." : "No se pudo completar la petición de IA. Tu pregunta sigue aquí; puedes intentar de nuevo o elegir la guía automática.") : "No se pudo preparar la orientación. Puedes intentarlo de nuevo, sin que esto tenga ningún significado astrológico.");
    } finally { if (requestId.current === myRequest) { setAnswerLoading(false); if (useAI) resetAIChoices(true); setLocalProgress(""); } }
  }

  function clearOracle() {
    requestId.current++;
    oracleAbort.current?.abort();
    setMessages([]);
    setAnswerLoading(false);
    setOracleError("");
    setQuestion("");
    setQuestionStyle(null);
    clearLocalEngine();
    resetAIChoices();
  }

  function discussReading(text:string,style:"astrology"|"tarot"){
    if(!enabled("oracle")||answerLoading)return;
    setQuestion(text.slice(0,1000));setQuestionStyle(style);setOracleError("");resetAIChoices(true);
    setOracleMode(capabilities?.aiAvailable?"ai":localSupported?"local":"guided");
    scrollTo("oraculo");
  }
  function reflectOn(text: string) {
    setReflectionPrompt(text);
    window.setTimeout(() => scrollTo("reflejo"), 30);
  }

  const name = profile.name.trim() || "Tu espacio";
  const nav = [
    ...(enabled("lunar") ? [{ name: "Astrología", id: "astrologia" }] : []),
    ...(enabled("tarot") ? [{ name: "Tarot", id: "tarot" }] : []),
    ...(enabled("reflection") ? [{ name: "El Reflejo", id: "reflejo" }, {name:"Mi historia",id:"historia"}] : []),
    ...(enabled("oracle") ? [{ name: "Conversar", id: "oraculo" }] : []),
  ];
  const allZones = Array.from(new Set([browserZone, ...ZONES]));
  const moonTimestamp = distanceDate(moon?.astronomy);

  return (
    <div className="pilot-page" style={{ "--pilot-accent": profile.accent } as CSSProperties}>
      <header className="pilot-header">
        <div className="pilot-header-inner">
          <a className="pilot-logo" href="#inicio"><span className="pilot-logo-symbol"><Compass size={23} strokeWidth={1.4} /></span><span>{name}<small>{profile.id === "personal" ? "FLUJO DEL DÍA" : "DEMO PROFESIONAL"}</small></span></a>
          <nav aria-label="Navegación principal" className="pilot-nav">
            {nav.map(item => <a key={item.id} href={`#${item.id}`} onClick={e=>{e.preventDefault();scrollTo(item.id);}} aria-current={viewOf(item.id)===activeView?"page":undefined}>{item.name}</a>)}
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
          <p className="pilot-fine"><ShieldCheck size={15}/> El diario de cada perfil de prueba se separa en este navegador. No se comparten reflexiones con profesionales. Solo tú puedes elegir extractos para una consulta opcional de IA.</p>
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
              <div className="pilot-hero-actions"><button className="pilot-primary" onClick={() => scrollTo("experiencia")}>Comienza tu experiencia <ArrowRight size={18}/></button>{enabled("reflection") && <button className="pilot-ghost" onClick={() => scrollTo("historia")}><BookOpen size={17}/> Mi historia</button>}</div>
              <p className="pilot-fine"><ShieldCheck size={16}/> Tu historia es tuya. Tú decides qué guardar y qué borrar.</p>
              <p className="pilot-pilot-note">Versión de prueba · guía automática por defecto · IA opcional con consentimiento · no introduzcas datos sensibles.</p>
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

        <section id="experiencia" className="pilot-shell pilot-experience-launch">
          <div className="pilot-experience-heading">
            <p className="pilot-eyebrow">TU ESPACIO DE HOY</p>
            <h2>¿Qué te gustaría explorar?</h2>
            <p>Elige una experiencia. Puedes cambiar de espacio cuando quieras y llevar cualquier aprendizaje a tu diario.</p>
          </div>
          <div className="pilot-launch-grid" aria-label="Elige tu experiencia">
            {enabled("lunar")&&<button type="button" className={`pilot-launch-card ${activeView==="astrologia"?"is-active":""}`} onClick={()=>scrollTo("astrologia")}><span className="pilot-launch-icon"><Moon size={29}/></span><span className="pilot-eyebrow">01 · EXPLORAR MIS CICLOS</span><strong>Astrología personal</strong><small>Introduce tu fecha de nacimiento y explora posiciones calculadas, tu Luna y su simbolismo en la vida cotidiana.</small><span className="pilot-launch-action">Calcular y explorar <ArrowRight size={17}/></span></button>}
            {enabled("tarot")&&<button type="button" className={`pilot-launch-card ${activeView==="tarot"?"is-active":""}`} onClick={()=>scrollTo("tarot")}><span className="pilot-launch-icon"><Sparkles size={29}/></span><span className="pilot-eyebrow">02 · ABRIR PERSPECTIVAS</span><strong>Tarot evolutivo</strong><small>Descubre la baraja original de Toni Real: una lectura predictiva simbólica, evolutiva y de autocuidado.</small><span className="pilot-launch-action">Hacer una tirada <ArrowRight size={17}/></span></button>}
            {enabled("reflection")&&<button type="button" className={`pilot-launch-card ${activeView==="reflejo"?"is-active":""}`} onClick={()=>scrollTo("reflejo")}><span className="pilot-launch-icon"><Feather size={29}/></span><span className="pilot-eyebrow">03 · ESCUCHARME</span><strong>El Reflejo</strong><small>Explora tus cinco dimensiones y escribe una reflexión. Conserva solo lo que tú decidas en tu historia.</small><span className="pilot-launch-action">Empezar mi reflexión <ArrowRight size={17}/></span></button>}
            {enabled("oracle")&&<button type="button" className={`pilot-launch-card ${activeView==="oraculo"?"is-active":""}`} onClick={()=>scrollTo("oraculo")}><span className="pilot-launch-icon"><Compass size={29}/></span><span className="pilot-eyebrow">04 · CONVERSAR</span><strong>Mi acompañante</strong><small>Plantea una inquietud y encuentra una nueva perspectiva. La IA de prueba solo aparece cuando está disponible.</small><span className="pilot-launch-action">Explorar una pregunta <ArrowRight size={17}/></span></button>}
          </div>
          <div className="pilot-workspace-tabs" aria-label="Cambiar de espacio">
            {nav.filter(n=>n.id!=="historia").map(n=><button type="button" key={n.id} aria-pressed={activeView===viewOf(n.id)} onClick={()=>scrollTo(n.id)}>{n.name}</button>)}
            {enabled("reflection")&&<button type="button" onClick={()=>scrollTo("historia")}><BookOpen size={16}/> Mi historia</button>}
          </div>
        </section>

        {enabled("lunar")&&<div className="pilot-workspace-panel" hidden={activeView!=="astrologia"}>
          <section id="astrologia" className="pilot-shell pilot-section"><AstrologyPanel onReflect={enabled("reflection")?reflectOn:undefined} onAsk={enabled("oracle")?text=>discussReading(text,"astrology"):undefined}/></section>
          <section className="pilot-section pilot-shell" id="hoy">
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
        </section></div>}

        {enabled("oracle") && <section hidden={activeView!=="oraculo"} id="oraculo" className="pilot-workspace-panel pilot-shell pilot-section">
          <div className="pilot-section-heading"><div><p className="pilot-eyebrow"><Sparkles size={16}/> MI ACOMPAÑANTE</p><h2>Conversa y comprende tu experiencia</h2><p className="pilot-muted">Formula una pregunta concreta. Usa la guía inmediata o la IA si está disponible. Si quieres, selecciona recuerdos de tu diario antes de cada consulta. Tu criterio sigue siendo tuyo.</p></div></div>
          <Card>
            <div className="pilot-between"><h3>¿Qué quieres explorar?</h3><button className="pilot-ghost" onClick={clearOracle}>Limpiar conversación</button></div>
            <p className="pilot-fine">Conversación temporal: no se guarda en tu diario ni se recupera al recargar la página. Limpiar oculta la sesión local, pero no revoca peticiones ya enviadas.</p>
            <div className="pilot-suggestions">{[profile.question,"¿Qué pequeño paso puedo dar hoy?","¿Cómo puedo afrontar una conversación con calma?"].map(q=><button key={q} type="button" className="pilot-chip" disabled={answerLoading} onClick={()=>{setQuestion(q);setAiConsent(false);}}>{q}</button>)}</div>
            <div className="pilot-oracle-form" role="group" aria-label="Preparar mi consulta">
              <fieldset className="pilot-oracle-mode" disabled={answerLoading}>
                <legend className="pilot-label">¿Cómo quieres explorar?</legend>
                <label className="pilot-oracle-choice"><input type="radio" name="oracle-mode" value="guided" checked={oracleMode==="guided"} onChange={()=>selectOracleMode("guided")}/><span><b>Guía inmediata (sin IA generativa)</b><small>Orientación simbólica que funciona en cualquier dispositivo. No necesitas descargar nada.</small></span></label>
                <label className="pilot-oracle-choice"><input type="radio" name="oracle-mode" value="local" checked={oracleMode==="local"} onChange={()=>selectOracleMode("local")}/><span><b>IA local gratuita · sin API ni tarjeta</b><small>El modelo se descarga una vez y genera respuestas en tu dispositivo. Tus textos no salen del navegador. Requiere WebGPU.</small></span></label>
                {capabilities?.aiAvailable&&<label className="pilot-oracle-choice"><input type="radio" name="oracle-mode" value="ai" checked={oracleMode==="ai"} onChange={()=>selectOracleMode("ai")}/><span><b>Conversación con IA en la nube (piloto privado)</b><small>Una respuesta generativa solo con autorización expresa y código de acceso.</small></span></label>}
              </fieldset>
              <label className="pilot-label" htmlFor="question">Escribe una pregunta breve</label>
              {questionStyle&&<p className="pilot-fine">Contexto preparado desde {questionStyle==="tarot"?"tu tirada de tarot":"tu lectura astrológica"}. Puedes editarlo antes de autorizar la consulta. No se envía automáticamente.</p>}
              <textarea className="pilot-input" rows={3} id="question" maxLength={1000} disabled={answerLoading} value={question} onChange={e=>{setQuestion(e.target.value); setAiConsent(false);}} placeholder="Por ejemplo, ¿qué quiero cuidar en esta situación?"/>
              {oracleMode !== "guided" ? <fieldset className="pilot-ai-controls" disabled={answerLoading}>
                <legend className="pilot-label">Qué deseas compartir con la IA</legend>
                {oracleMode==="local" ? <>
                  <p className="pilot-fine"><ShieldCheck size={15}/> Modelo abierto {LOCAL_MODEL_NAME}. La primera consulta descarga aproximadamente 1 GB de archivos del modelo desde su distribuidor oficial, preferiblemente por wifi. La respuesta se genera aquí, no en un servidor de IA. No se envían tu pregunta ni tus notas.</p>
                  <p className="pilot-fine">{localReady?"Modelo cargado en este dispositivo.":localSupported?"WebGPU detectado; la carga inicial puede tardar varios minutos.":"WebGPU no detectado. Prueba en Chrome o Edge actualizado en ordenador, o utiliza la guía automática."}</p>
                  {localProgress&&<p role="status" aria-live="polite" className="pilot-muted">{localProgress}</p>}
                </> : <p className="pilot-fine"><ShieldCheck size={15}/> IA a través de {capabilities?.provider||"el proveedor configurado"}. Usa solo ejemplos no sensibles, sin datos de terceras personas. El proveedor procesa las consultas fuera de tu dispositivo (Groq: Estados Unidos); puede conservar datos para seguridad si no está habilitada la retención cero. No se envía el diario sin elegir reflexiones.</p>}
                {oracleMode==="ai"&&capabilities?.model && <p className="pilot-fine">Modelo configurado: {capabilities.model} (sujeto a disponibilidad).</p>}
                {oracleMode==="ai"&&!capabilities?.aiAvailable && <div className="pilot-ai-unavailable"><p>{capabilityError ? "No se pudo comprobar si la IA está disponible." : capabilities ? "La IA no está disponible en este momento. Puedes seguir utilizando la guía automática." : "Comprobando disponibilidad de IA…"}</p><button className="pilot-ghost" type="button" disabled={!capabilities && !capabilityError} onClick={()=>setCapabilityRetry(n=>n+1)}>Volver a comprobar</button></div>}
                {oracleMode==="ai"&&capabilities?.pilotCodeRequired && <div className="pilot-invite-box">
                  {pilotCodePrepared ? <div className="pilot-between"><span role="status" className="pilot-code-ready"><Check size={18}/> Código preparado para esta sesión.</span><button className="pilot-ghost" type="button" onClick={()=>{setPilotCodePrepared(false);setAiConsent(false);}}>Cambiar código</button></div> : <>
                    <label className="pilot-label" htmlFor="pilot-invite">Código de prueba de El Reflejo</label>
                    <div className="pilot-invite-row"><input id="pilot-invite" className="pilot-input pilot-code-input" type="text" autoComplete="off" autoCapitalize="none" spellCheck={false} inputMode="text" aria-describedby="pilot-code-help" value={pilotCode} maxLength={200} onChange={e=>{setPilotCode(e.target.value);setAiConsent(false);}} placeholder="Pega aquí el código privado"/><button className="pilot-ghost" type="button" disabled={!pilotCode.trim()} onClick={()=>{setPilotCodePrepared(true);setAiConsent(false);}}>Usar este código</button></div>
                  </>}
                  <p className="pilot-fine" id="pilot-code-help">El código no se guarda. Se valida en el servidor al enviar tu consulta.</p>
                </div>}
                {messages.length > 0 && <div className="pilot-ai-panel">
                  <label className="pilot-oracle-choice"><input type="checkbox" checked={includeHistory} onChange={e=>{setIncludeHistory(e.target.checked);setAiConsent(false);}}/><span><b>Incluir los últimos mensajes de esta sesión</b><small>Hasta 6 mensajes, con 1000 caracteres por mensaje. Pueden contener detalles ya compartidos con la IA de reflexiones anteriores.</small></span></label>
                  {includeHistory && <details className="pilot-share-preview"><summary>Ver exactamente los mensajes que se enviarían</summary>{messages.slice(-6).map(m=><p key={m.id}><b>{m.role==="user"?"Tú":"Guía"}:</b> {m.content.slice(0,1000)}</p>)}</details>}
                </div>}
                {(profile.id!=="mindfulness"||questionStyle!==null)&&<label className="pilot-oracle-choice pilot-trend-choice"><input type="checkbox" checked={includeSymbolicTrend} onChange={e=>{setIncludeSymbolicTrend(e.target.checked);setAiConsent(false);}}/><span><b>Incluir una tendencia simbólica a corto plazo</b><small>La lectura explora una dirección o situación que podría desarrollarse en los próximos días, además de la mirada evolutiva y de autocuidado. No anuncia hechos seguros.</small></span></label>}
                {enabled("reflection") && <div className="pilot-ai-panel">
                  <h4>Reflexiones de mi diario (opcional)</h4>
                  <p className="pilot-fine">Elige hasta 3 reflexiones de este perfil. Puedes revisar y editar el extracto de cada una antes de compartirlo. El texto enviado se limita a 1200 caracteres; tu diario no se modifica.</p>
                  <div className="pilot-between"><button type="button" className="pilot-ghost" onClick={loadMemoryChoices}>{memoryEntries===null?"Abrir reflexiones locales":"Actualizar reflexiones locales"}</button>{memoryEntries!==null && <button type="button" className="pilot-ghost" onClick={()=>{setMemoryEntries(null);setSelectedMemories([]);setAiConsent(false);}}>Ocultar y quitar selección</button>}</div>
                  {memoryError && <p role="alert" className="pilot-error">{memoryError}</p>}
                  {memoryEntries!==null && <div className="pilot-memory-list">
                    <p className="pilot-fine" aria-live="polite">{selectedMemories.length} de 3 seleccionadas. {memoryEntries.length===0?"No hay reflexiones guardadas.":""}</p>
                    {memoryEntries.map(entry=>{
                      const selected=selectedMemories.find(m=>m.id===entry.id);
                      const source=memoryExcerpt(entry);
                      return <div key={entry.id} className="pilot-memory-item"><label className="pilot-oracle-choice"><input type="checkbox" checked={!!selected} disabled={!selected && selectedMemories.length>=3} onChange={()=>toggleMemory(entry)}/><span><b>{displayMemoryDate(entry.createdAt)}</b><small>{source.slice(0,150)}{source.length>150?"…":""}</small></span></label>
                        {selected && <div className="pilot-memory-edit"><label className="pilot-label" htmlFor={"memory-"+entry.id}>Extracto exacto para compartir ({selected.text.length}/1200)</label><textarea id={"memory-"+entry.id} className="pilot-input" rows={4} maxLength={1200} value={selected.text} onChange={e=>{setAiConsent(false);setSelectedMemories(old=>old.map(m=>m.id===entry.id?{...m,text:e.target.value}:m));}}/><p className="pilot-fine">Puedes quitar cualquier dato que no quieras enviar. Un extracto vacío se omite.</p></div>}
                      </div>;
                    })}
                  </div>}
                </div>}
                <label className="pilot-oracle-choice pilot-consent"><input type="checkbox" checked={aiConsent} onChange={e=>setAiConsent(e.target.checked)}/><span>{oracleMode==="local"?"Autorizo usar mi pregunta y solo los mensajes y extractos seleccionados en el modelo local de mi navegador. Entiendo que se pueden descargar archivos del modelo y que la autorización no se guarda.":"Autorizo el envío de mi pregunta y únicamente los mensajes y extractos que he escogido para esta consulta mediante el proveedor indicado y el modelo generativo. Entiendo que esta autorización no se guarda ni se aplica a la siguiente consulta."}</span></label>
              </fieldset> : <p className="pilot-fine"><ShieldCheck size={15}/> Al enviar, solo la pregunta y preferencias de contexto lunar pasan al servidor de esta demo para generar una guía; no se guarda en tu diario ni se comparte con una IA externa. No escribas datos sensibles.</p>}
              <p className="pilot-send-status" role="status" aria-live="polite">{answerLoading?"Consulta en curso. La respuesta aparecerá aquí debajo.":latestQuestionAnswered&&!aiConsent&&!oracleError?"✓ Respuesta recibida. Tu pregunta se conserva; la lectura está aquí debajo.":sendBlockedReason || "Todo listo. Pulsa el botón para enviar."}</p>
              <div className="pilot-submit-row"><button className="pilot-primary" type="button" onClick={()=>void askGuide()} disabled={answerLoading||!!sendBlockedReason}>{answerLoading?"Preparando orientación…":oracleMode==="local"?"Explorar con IA local gratuita":oracleMode==="ai"?"Enviar consulta autorizada a IA":"Explorar mi pregunta"} <ArrowRight size={16}/></button>{messages.length>0&&<button type="button" className="pilot-ghost" disabled={answerLoading} onClick={()=>{setQuestion("");setAiConsent(false);setOracleError("");document.getElementById("question")?.focus();}}>Nueva pregunta</button>}</div>
            </div>
            {oracleError && <p role="alert" className="pilot-error">{oracleError}</p>}
            {messages.length>0&&<h3 className="pilot-result-heading">Tu lectura y conversación</h3>}
            {messages.length > 0 && <div className="pilot-chat" aria-live="polite">{messages.map((m,i)=><div className={`pilot-message ${m.role==="user"?"pilot-message-user":""}`} key={m.id} tabIndex={m.role==="guide"?-1:undefined} ref={m.role==="guide"&&i===messages.length-1?latestAnswerRef:undefined}><small>{m.role==="user"?"TU PREGUNTA":m.mode==="local"?"IA GENERATIVA LOCAL · SIN API":m.mode==="ai"?"ORIENTACIÓN IA GENERATIVA":"GUÍA SIMBÓLICA AUTOMÁTICA · SIN IA"}</small>{m.model && <small>Modelo: {m.model}</small>}<div className="pilot-message-reading">{m.role==="guide"?<ReactMarkdown skipHtml allowedElements={["p","strong","em","ul","ol","li","blockquote","h1","h2","h3","h4","h5","h6","hr","code","br","pre"]} unwrapDisallowed>{m.content}</ReactMarkdown>:<p>{m.content}</p>}</div>{m.disclaimer && <p className="pilot-fine">{m.disclaimer}</p>}{m.role==="guide" && enabled("reflection") && <button className="pilot-text-btn" onClick={()=>reflectOn("¿Qué me sugiere esta orientación y qué elegiría por mí mismo?")}>Explorar en El Reflejo <ArrowRight size={14}/></button>}</div>)}</div>}
          </Card>
        </section>}

        {enabled("tarot")&&<section hidden={activeView!=="tarot"} id="tarot" className="pilot-workspace-panel pilot-shell pilot-section"><TarotPanel onReflect={enabled("reflection")?reflectOn:undefined} onAsk={enabled("oracle")?text=>discussReading(text,"tarot"):undefined}/></section>}

        {enabled("reflection") && <section hidden={activeView!=="reflejo"} className="pilot-workspace-panel pilot-shell pilot-section" aria-label="Reflexión e historia personal"><ReflejoJournal key={profile.id} scopeId={profile.id} onDirtyChange={(dirty) => { dirtyReflection.current = dirty; }} brandName={name} dateLabel={moon?.dateStr} initialPrompt={reflectionPrompt || undefined}/></section>}

        <section className="pilot-shell pilot-section" id="profesional"><Card className="pilot-professional"><p className="pilot-eyebrow">PARA PROFESIONALES · DEMOSTRACIÓN</p><h2>Tu conocimiento. Tu identidad.</h2><p>Una misma base para crear experiencias con tu propio nombre, metodología y módulos. Cambia el perfil de demostración y observa cómo podría adaptarse a astrología, tarot o mindfulness.</p><button className="pilot-primary" onClick={()=>{setStudio(true);window.scrollTo({top:0,behavior:"smooth"});}}>Abrir laboratorio de personalización <Settings2 size={17}/></button><p className="pilot-fine">No es aún una plataforma multiusuario ni una suscripción. Los perfiles son ficticios, no profesionales reales. En producción serán necesarios seguridad, consentimiento, contratos y costes validados.</p></Card></section>
      </main>
      <footer className="pilot-footer"><div className="pilot-shell pilot-between"><div><b>{name}</b><p>Un espacio para volver a ti · piloto de producto</p></div>{profile.id==="personal"?<a href="https://tonireal.vercel.app/" target="_blank" rel="noopener noreferrer">Creado por Toni Real ↗</a>:<span>Identidad de demostración · sin contacto asociado</span>}</div><div className="pilot-shell pilot-fine">Herramienta de reflexión; no sustituye tu criterio, ni asesoramiento médico, psicológico, legal o financiero.</div></footer>
    </div>
  );
}
