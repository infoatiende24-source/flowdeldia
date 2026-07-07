"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Moon,
  Sparkles,
  ChevronDown,
  Send,
  Menu,
  X,
  Star,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

/* ─── Types ─── */
type Hemisphere = 'north' | 'south';

interface ActivityScore {
  name: string;
  emoji: string;
  score: number;
  description: string;
}

interface MoonData {
  phase: string;
  phaseEmoji: string;
  phaseIndex: number;
  illumination: number;
  sign: string;
  signEmoji: string;
  signElement: string;
  signThemes: string[];
  age: number;
  energyScore: number;
  dailyAdvice: string;
  favorable: string[];
  avoid: string[];
  activities: ActivityScore[];
  dateStr: string;
  dayName: string;
  hemisphere: Hemisphere;
  season: string;
}

interface WeeklyDay extends MoonData {
  dayShort: string;
  isToday: boolean;
}

interface OracleMessage {
  role: "user" | "oracle";
  content: string;
}

/* ─── Suggested questions ─── */
const SUGGESTIONS = [
  "¿Hoy es buen día para vender?",
  "¿Hoy es buen día para crear contenido?",
  "¿Hoy es buen día para descansar?",
  "¿Hoy es buen día para negociar?",
];

/* ─── Coming soon features ─── */
const COMING_SOON = [
  { emoji: "📅", title: "Agenda lunar personalizada", desc: "Tu agenda mensual adaptada a las fases y signos lunares." },
  { emoji: "📄", title: "PDF semanal descargable", desc: "Resumen semanal en PDF para imprimir o guardar." },
  { emoji: "🔔", title: "Recordatorios diarios", desc: "Recibe tu flujo cada mañana por notificación o email." },
  { emoji: "🤖", title: "Asistente IA personalizado", desc: "Un asistente que aprende tus rutinas y te orienta mejor." },
  { emoji: "🎴", title: "Integración con tarot evolutivo", desc: "Combina la energía lunar con tiradas de tarot interpretadas." },
  { emoji: "🧘", title: "Meditaciones guiadas", desc: "Sesiones de meditación adaptadas a la energía del día." },
];

/* ─── WhatsApp Services ─── */
const WA_SERVICES = [
  { emoji: "🎴", label: "Lecturas de Tarot", msg: "Hola Toni, me gustaría información sobre las lecturas de Tarot." },
  { emoji: "🔮", label: "Lecturas de Runas", msg: "Hola Toni, me interesa una lectura de Runas." },
  { emoji: "⭐", label: "Lecturas Astrológicas", msg: "Hola Toni, quiero una lectura astrológica." },
  { emoji: "🪞", label: "Autoconocimiento", msg: "Hola Toni, me gustaría trabajar en autoconocimiento." },
  { emoji: "🧘", label: "Meditación", msg: "Hola Toni, me interesa la meditación." },
  { emoji: "🌤️", label: "Programas Mindfulness", msg: "Hola Toni, quiero saber sobre los programas Mindfulness." },
  { emoji: "⚡", label: "Asesoramiento Energético", msg: "Hola Toni, necesito asesoramiento energético." },
];

const WA_NUMBER = "34667470862";

function WhatsAppFab() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close panel on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        const fab = document.querySelector(".wa-fab");
        if (fab && !fab.contains(e.target as Node)) setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const openWhatsApp = (msg: string) => {
    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank");
  };

  return (
    <>
      {/* Floating button */}
      <div className="wa-fab">
        <button
          className="wa-fab-btn"
          onClick={() => setOpen(!open)}
          aria-label="Abrir WhatsApp"
        >
          {open ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f5f0e8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <img src="/whatsapp-dorado.png" alt="WhatsApp" className="w-10 h-10" draggable={false} />
          )}
        </button>
      </div>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="wa-panel"
          >
            {/* Header — gold gradient */}
            <div className="p-4 pb-3" style={{ background: 'linear-gradient(135deg, #1a150a 0%, #0f0d08 50%, #12100a 100%)' }}>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm gold-gradient-text" style={{ background: 'linear-gradient(135deg, #f0c060, #b8860b)' }}>
                  <span className="text-[#080810]" style={{ WebkitTextFillColor: '#080810' }}>TR</span>
                </div>
                <div>
                  <p className="text-[#f5f0e8] text-sm font-semibold">Toni Real</p>
                  <p className="text-[#d4a24e] text-xs flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#d4a24e] inline-block" />
                    En línea
                  </p>
                </div>
              </div>
              <p className="text-[#f5f0e8]/80 text-xs leading-relaxed">
                Bienvenido. ¿En qué puedo ayudarte hoy? Elige un servicio o abre una conversación libre conmigo.
              </p>
            </div>

            {/* Services list — dark gold theme */}
            <div className="p-3 space-y-1 max-h-[320px] overflow-y-auto" style={{ background: '#0a0908' }}>
              {WA_SERVICES.map((s) => (
                <button
                  key={s.label}
                  onClick={() => openWhatsApp(s.msg)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[rgba(212,162,78,0.08)] transition-colors text-left group"
                >
                  <span className="text-lg flex-shrink-0">{s.emoji}</span>
                  <span className="text-[#f5f0e8] text-sm group-hover:text-[#d4a24e] transition-colors">{s.label}</span>
                  <svg className="w-4 h-4 text-[#6b6358] ml-auto flex-shrink-0 group-hover:text-[#d4a24e] transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
                  </svg>
                </button>
              ))}
            </div>

            {/* Free conversation CTA — gold gradient */}
            <div className="p-3 pt-0" style={{ background: '#0a0908' }}>
              <button
                onClick={() => openWhatsApp("Hola Toni, quiero hablar contigo.")}
                className="gold-shimmer-btn w-full py-3 rounded-xl text-sm"
              >
                Iniciar conversación libre
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ═══════════════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════════════ */
export default function HomePage() {
  const [moonData, setMoonData] = useState<MoonData | null>(null);
  const [weeklyData, setWeeklyData] = useState<WeeklyDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hemisphere, setHemisphere] = useState<Hemisphere>('north');

  // Oracle state
  const [oracleQuestion, setOracleQuestion] = useState("");
  const [oracleMessages, setOracleMessages] = useState<OracleMessage[]>([]);
  const [oracleLoading, setOracleLoading] = useState(false);
  const oracleEndRef = useRef<HTMLDivElement>(null);

  // Refs for scroll
  const todayRef = useRef<HTMLDivElement>(null);
  const oracleRef = useRef<HTMLDivElement>(null);

  const isInitialMount = useRef(true);

  useEffect(() => {
    async function fetchData() {
      if (isInitialMount.current) {
        setLoading(true);
        isInitialMount.current = false;
      } else {
        setRefreshing(true);
      }
      try {
        const [lunarRes, weeklyRes] = await Promise.all([
          fetch(`/api/lunar?hemisphere=${hemisphere}&t=${Date.now()}`, { cache: 'no-store' }),
          fetch(`/api/weekly?hemisphere=${hemisphere}&t=${Date.now()}`, { cache: 'no-store' }),
        ]);
        const lunar = await lunarRes.json();
        const weekly = await weeklyRes.json();
        setMoonData(lunar);
        setWeeklyData(weekly);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    }
    fetchData();
  }, [hemisphere]);

  useEffect(() => {
    oracleEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [oracleMessages]);

  const askOracle = useCallback(async (question: string) => {
    if (!question.trim() || oracleLoading) return;

    setOracleMessages((prev) => [...prev, { role: "user", content: question }]);
    setOracleQuestion("");
    setOracleLoading(true);

    try {
      const res = await fetch("/api/oracle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, hemisphere }),
      });
      const data = await res.json();
      setOracleMessages((prev) => [...prev, { role: "oracle", content: data.answer }]);
    } catch {
      setOracleMessages((prev) => [
        ...prev,
        { role: "oracle", content: "El oráculo necesita un momento de silencio. Inténtalo de nuevo." },
      ]);
    } finally {
      setOracleLoading(false);
    }
  }, [oracleLoading, hemisphere]);

  const scrollToToday = () => todayRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  const scrollToOracle = () => oracleRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  /* ─── Loading skeleton ─── */
  if (loading) {
    return (
      <div className="min-h-screen bg-[#080810] flex items-center justify-center">
        <div className="text-center">
          <div className="oracle-orb w-20 h-20 rounded-full mx-auto mb-6" />
          <p className="gold-gradient-text text-xl font-semibold">Consultando las estrellas...</p>
        </div>
      </div>
    );
  }

  if (!moonData) return null;

  const energyLabel =
    moonData.energyScore >= 8 ? "Excelente energía para avanzar" :
    moonData.energyScore >= 6 ? "Buena energía para avanzar" :
    moonData.energyScore >= 4 ? "Energía moderada, elige con intención" :
    "Energía baja, prioriza lo esencial";

  return (
    <div className="min-h-screen flex flex-col bg-[#080810]">
      {/* ═══ NAVBAR ═══ */}
      <nav className="nav-blur sticky top-0 z-50 border-b border-[rgba(212,162,78,0.1)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2">
            <Moon className="w-6 h-6 text-[#d4a24e]" />
            <span className="gold-gradient-text font-bold text-lg tracking-tight">Flujo del Día</span>
          </a>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <button onClick={scrollToToday} className="text-sm text-[#a09888] hover:text-[#f5f0e8] transition-colors">
              Ver energía de hoy
            </button>
            <button onClick={() => document.getElementById('weekly')?.scrollIntoView({ behavior: 'smooth' })} className="text-sm text-[#a09888] hover:text-[#f5f0e8] transition-colors">
              Consultar semana
            </button>
            <button onClick={scrollToOracle} className="text-sm text-[#a09888] hover:text-[#f5f0e8] transition-colors">
              Oráculo
            </button>

            {/* Hemisphere toggle */}
            <div className="flex items-center gap-2 ml-2">
              {refreshing && (
                <svg className="w-3.5 h-3.5 text-[#d4a24e] animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" strokeDasharray="32 16" strokeLinecap="round" />
                </svg>
              )}
              <button
                onClick={() => setHemisphere('north')}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                  hemisphere === 'north'
                    ? 'bg-[rgba(212,162,78,0.15)] border-[rgba(212,162,78,0.4)] text-[#d4a24e]'
                    : 'border-[rgba(212,162,78,0.1)] text-[#6b6358] hover:text-[#a09888] hover:border-[rgba(212,162,78,0.2)]'
                }`}
              >
                Hemisferio Norte
              </button>
              <button
                onClick={() => setHemisphere('south')}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                  hemisphere === 'south'
                    ? 'bg-[rgba(212,162,78,0.15)] border-[rgba(212,162,78,0.4)] text-[#d4a24e]'
                    : 'border-[rgba(212,162,78,0.1)] text-[#6b6358] hover:text-[#a09888] hover:border-[rgba(212,162,78,0.2)]'
                }`}
              >
                Hemisferio Sur
              </button>
            </div>
          </div>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden text-[#a09888] hover:text-[#f5f0e8] transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-[rgba(212,162,78,0.1)] bg-[rgba(8,8,16,0.95)]"
            >
              <div className="px-4 py-4 flex flex-col gap-3">
                <button onClick={() => { scrollToToday(); setMobileMenuOpen(false); }} className="text-sm text-[#a09888] hover:text-[#f5f0e8] transition-colors text-left">
                  Ver energía de hoy
                </button>
                <button onClick={() => { document.getElementById('weekly')?.scrollIntoView({ behavior: 'smooth' }); setMobileMenuOpen(false); }} className="text-sm text-[#a09888] hover:text-[#f5f0e8] transition-colors text-left">
                  Consultar semana
                </button>
                <button onClick={() => { scrollToOracle(); setMobileMenuOpen(false); }} className="text-sm text-[#a09888] hover:text-[#f5f0e8] transition-colors text-left">
                  Oráculo
                </button>

                {/* Hemisphere toggle - mobile */}
                <div className="flex items-center gap-2 mt-2 pt-3 border-t border-[rgba(212,162,78,0.1)]">
                  <span className="text-xs text-[#6b6358]">Hemisferio:</span>
                  {refreshing && (
                    <svg className="w-3.5 h-3.5 text-[#d4a24e] animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" strokeDasharray="32 16" strokeLinecap="round" />
                    </svg>
                  )}
                  <button
                    onClick={() => { setHemisphere('north'); setMobileMenuOpen(false); }}
                    className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                      hemisphere === 'north'
                        ? 'bg-[rgba(212,162,78,0.15)] border-[rgba(212,162,78,0.4)] text-[#d4a24e]'
                        : 'border-[rgba(212,162,78,0.1)] text-[#6b6358]'
                    }`}
                  >
                    Norte
                  </button>
                  <button
                    onClick={() => { setHemisphere('south'); setMobileMenuOpen(false); }}
                    className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                      hemisphere === 'south'
                        ? 'bg-[rgba(212,162,78,0.15)] border-[rgba(212,162,78,0.4)] text-[#d4a24e]'
                        : 'border-[rgba(212,162,78,0.1)] text-[#6b6358]'
                    }`}
                  >
                    Sur
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <main className="flex-1">
        {/* ═══ HERO ═══ */}
        <section className="hero-section relative py-20 sm:py-28 px-4">
          {/* Floating oracle ball in the background */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
            <div className="oracle-orb w-72 h-72 sm:w-96 sm:h-96 lg:w-[28rem] lg:h-[28rem] rounded-full" />
          </div>
          <div className="max-w-4xl mx-auto text-center relative z-10">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4 leading-tight"
            >
              Planifica en{" "}
              <span className="gold-gradient-text">sintonía</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="text-[#a09888] text-lg sm:text-xl mb-2 font-light tracking-wide"
            >
              Agenda energética consciente
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="text-[#a09888]/70 text-sm sm:text-base max-w-xl mx-auto mb-10"
            >
              Una brújula diaria para saber qué energía está disponible y cómo aprovecharla mejor.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.45 }}
              className="flex flex-col sm:flex-row gap-3 justify-center"
            >
              <Button onClick={scrollToToday} className="gold-shimmer-btn rounded-full px-8 py-5 text-sm">
                <Moon className="w-4 h-4 mr-2" /> Ver energía de hoy
              </Button>
              <Button
                onClick={scrollToOracle}
                variant="outline"
                className="rounded-full px-8 py-5 text-sm border-[rgba(212,162,78,0.3)] text-[#d4a24e] hover:bg-[rgba(212,162,78,0.1)] hover:border-[rgba(212,162,78,0.5)] transition-all"
              >
                <Sparkles className="w-4 h-4 mr-2" /> Consultar al Oráculo
              </Button>
            </motion.div>
          </div>
          {/* Decorative gold line */}
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[rgba(212,162,78,0.3)] to-transparent" />
        </section>

        {/* ═══ ORACLE SECTION ═══ */}
        <section ref={oracleRef} id="oracle" className="oracle-container py-16 sm:py-20 px-4">
          <div className="max-w-2xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-8"
            >
              <h2 className="text-2xl sm:text-3xl font-bold mb-2">
                <span className="gold-gradient-text">Oráculo del Flujo</span>
              </h2>
              <p className="text-[#a09888] text-sm">
                Escribe una pregunta sobre tu día y recibe una orientación basada en la energía disponible
              </p>
            </motion.div>

            {/* Chat container */}
            <div className="premium-card oracle-gold-border rounded-2xl p-4 sm:p-6">
              {/* Messages */}
              <div className="min-h-[180px] max-h-[400px] overflow-y-auto mb-4 space-y-4 pr-2">
                {oracleMessages.length === 0 && (
                  <div className="text-center py-8">
                    <div className="oracle-orb w-16 h-16 rounded-full mx-auto mb-4" />
                    <p className="text-[#a09888] text-sm">El oráculo espera tu pregunta...</p>
                  </div>
                )}
                {oracleMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`oracle-message flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        msg.role === "user"
                          ? "bg-[rgba(212,162,78,0.15)] text-[#f0c060] rounded-br-md"
                          : "bg-[rgba(212,162,78,0.06)] text-[#f5f0e8] rounded-bl-md border border-[rgba(212,162,78,0.08)]"
                      }`}
                    >
                      {msg.role === "oracle" && (
                        <div className="flex items-center gap-2 mb-2">
                          <Sparkles className="w-3.5 h-3.5 text-[#d4a24e]" />
                          <span className="text-xs text-[#d4a24e] font-medium">Oráculo del Flujo</span>
                        </div>
                      )}
                      {msg.content}
                    </div>
                  </div>
                ))}
                {oracleLoading && (
                  <div className="oracle-message flex justify-start">
                    <div className="bg-[rgba(212,162,78,0.06)] text-[#f5f0e8] rounded-2xl rounded-bl-md px-4 py-3 border border-[rgba(212,162,78,0.08)]">
                      <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="w-3.5 h-3.5 text-[#d4a24e]" />
                        <span className="text-xs text-[#d4a24e] font-medium">Oráculo del Flujo</span>
                      </div>
                      <div className="flex gap-1.5">
                        <span className="typing-dot w-2 h-2 rounded-full bg-[#d4a24e]" />
                        <span className="typing-dot w-2 h-2 rounded-full bg-[#d4a24e]" />
                        <span className="typing-dot w-2 h-2 rounded-full bg-[#d4a24e]" />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={oracleEndRef} />
              </div>

              {/* Suggestions (show when no messages) */}
              {oracleMessages.length === 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => askOracle(s)}
                      className="text-xs px-3 py-1.5 rounded-full border border-[rgba(212,162,78,0.2)] text-[#a09888] hover:text-[#f0c060] hover:border-[rgba(212,162,78,0.4)] transition-all"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {/* Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  askOracle(oracleQuestion);
                }}
                className="flex gap-2"
              >
                <Input
                  value={oracleQuestion}
                  onChange={(e) => setOracleQuestion(e.target.value)}
                  placeholder="Pregunta sobre las energías del día..."
                  className="flex-1 bg-[rgba(212,162,78,0.05)] border-[rgba(212,162,78,0.15)] text-[#f5f0e8] placeholder:text-[#a09888]/50 focus:border-[rgba(212,162,78,0.4)] rounded-xl h-11"
                  disabled={oracleLoading}
                />
                <Button
                  type="submit"
                  disabled={oracleLoading || !oracleQuestion.trim()}
                  className="gold-shimmer-btn rounded-xl h-11 px-4"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </div>
          </div>
        </section>

        {/* ═══ TODAY'S ENERGY ═══ */}
        <section ref={todayRef} className="py-16 sm:py-20 px-4">
          <div className="max-w-5xl mx-auto">
            {/* Date & Moon Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <p className="text-[#a09888] text-sm mb-2 capitalize">{moonData.dateStr}</p>
              <h2 className="text-3xl sm:text-4xl font-bold mb-1">
                <span className="text-[#f5f0e8]">{moonData.signEmoji} Luna en </span>
                <span className="gold-gradient-text">{moonData.sign}</span>
              </h2>
              <p className="text-[#a09888] text-lg">
                {moonData.phaseEmoji} {moonData.phase}
              </p>
              <p className="text-[#d4a24e] text-sm mt-2">
                Energía: {moonData.signThemes.join(", ")}
              </p>
              {/* Hemisphere & Season indicator */}
              <div className="flex items-center justify-center gap-3 mt-3">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#a09888]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#d4a24e] inline-block" />
                  {hemisphere === 'north' ? 'Hemisferio Norte' : 'Hemisferio Sur'}
                </span>
                <span className="text-[#6b6358]">·</span>
                <span className="text-xs text-[#a09888]">{moonData.season}</span>
              </div>
            </motion.div>

            {/* Energy Score & Advice */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="premium-card gold-border-gradient rounded-2xl p-6 sm:p-8 mb-8"
            >
              <div className="flex flex-col lg:flex-row gap-8 items-start">
                {/* Score */}
                <div className="flex-shrink-0 text-center lg:text-left">
                  <p className="text-[#a09888] text-xs uppercase tracking-widest mb-2">Energía general</p>
                  <div className="flex items-baseline gap-1 justify-center lg:justify-start">
                    <span className="gold-gradient-text text-5xl sm:text-6xl font-bold">{moonData.energyScore}</span>
                    <span className="text-[#a09888] text-xl">/10</span>
                  </div>
                  <p className="text-[#f5f0e8] text-sm mt-2 font-medium">{energyLabel}</p>
                  {/* Energy bar */}
                  <div className="w-40 h-1.5 rounded-full bg-[rgba(212,162,78,0.1)] mt-3 mx-auto lg:mx-0 overflow-hidden">
                    <div
                      className="energy-bar h-full rounded-full"
                      style={{ width: `${moonData.energyScore * 10}%` }}
                    />
                  </div>
                </div>

                {/* Advice */}
                <div className="flex-1">
                  <p className="text-[#a09888] text-xs uppercase tracking-widest mb-3">Consejo práctico</p>
                  <p className="text-[#f5f0e8] text-base leading-relaxed">{moonData.dailyAdvice}</p>
                </div>
              </div>
            </motion.div>

            {/* Favorable / Avoid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="premium-card rounded-2xl p-6"
              >
                <div className="flex items-center gap-2 mb-4">
                  <ArrowUp className="w-4 h-4 text-[#d4a24e]" />
                  <h3 className="text-sm font-semibold text-[#d4a24e] uppercase tracking-wider">Hoy favorece</h3>
                </div>
                <ul className="space-y-2">
                  {moonData.favorable.map((item, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-[#f5f0e8]">
                      <span className="w-1 h-1 rounded-full bg-[#d4a24e] flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="premium-card rounded-2xl p-6"
              >
                <div className="flex items-center gap-2 mb-4">
                  <ArrowDown className="w-4 h-4 text-[#a09888]" />
                  <h3 className="text-sm font-semibold text-[#a09888] uppercase tracking-wider">Hoy conviene evitar</h3>
                </div>
                <ul className="space-y-2">
                  {moonData.avoid.map((item, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-[#a09888]">
                      <span className="w-1 h-1 rounded-full bg-[#a09888]/50 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </div>

            {/* ═══ ACTIVITY BOARD ═══ */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-4"
            >
              <h3 className="text-xl sm:text-2xl font-bold mb-2">
                <span className="gold-gradient-text">Tablero de Actividades</span>
              </h3>
              <p className="text-[#a09888] text-sm mb-8">
                Puntuación de 0 a 10 según la energía disponible hoy
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-20">
              {moonData.activities.map((act, i) => (
                <motion.div
                  key={act.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="premium-card rounded-xl p-4 group hover:border-[rgba(212,162,78,0.25)] transition-all"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{act.emoji}</span>
                      <span className="text-sm font-medium text-[#f5f0e8]">{act.name}</span>
                    </div>
                    <div className="flex items-baseline gap-0.5">
                      <span className={`text-lg font-bold ${
                        act.score >= 8 ? "text-[#f0c060]" :
                        act.score >= 6 ? "text-[#d4a24e]" :
                        act.score >= 4 ? "text-[#a09888]" :
                        "text-[#6b6358]"
                      }`}>{act.score}</span>
                      <span className="text-xs text-[#6b6358]">/10</span>
                    </div>
                  </div>
                  {/* Mini bar */}
                  <div className="w-full h-1 rounded-full bg-[rgba(212,162,78,0.08)] mb-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        act.score >= 8 ? "energy-bar" : "bg-[rgba(212,162,78,0.4)]"
                      }`}
                      style={{ width: `${act.score * 10}%` }}
                    />
                  </div>
                  <p className="text-xs text-[#a09888] leading-relaxed">{act.description}</p>
                </motion.div>
              ))}
            </div>

            {/* ═══ WEEKLY AGENDA ═══ */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              id="weekly"
              className="mb-4"
            >
              <h3 className="text-xl sm:text-2xl font-bold mb-2">
                <span className="gold-gradient-text">Agenda Semanal del Flujo</span>
              </h3>
              <p className="text-[#a09888] text-sm mb-8">
                Vista previa de la energía de cada día esta semana
              </p>
            </motion.div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 mb-20">
              {weeklyData.map((day, i) => (
                <motion.div
                  key={day.dayShort}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className={`premium-card rounded-xl p-3 sm:p-4 text-center ${
                    day.isToday ? "gold-border-gradient" : ""
                  }`}
                >
                  <p className="text-xs text-[#a09888] mb-1 font-medium">{day.dayShort}</p>
                  {day.isToday && (
                    <span className="inline-block text-[10px] px-2 py-0.5 rounded-full bg-[rgba(212,162,78,0.15)] text-[#d4a24e] mb-2">
                      Hoy
                    </span>
                  )}
                  <div className="text-2xl mb-1">{day.phaseEmoji}</div>
                  <p className="text-xs text-[#f5f0e8] font-medium mb-0.5">{day.signEmoji} {day.sign}</p>
                  <p className="text-[10px] text-[#a09888] mb-2">{day.phase}</p>
                  <div className="flex items-baseline justify-center gap-0.5">
                    <span className={`text-lg font-bold ${
                      day.energyScore >= 8 ? "text-[#f0c060]" :
                      day.energyScore >= 6 ? "text-[#d4a24e]" :
                      "text-[#a09888]"
                    }`}>{day.energyScore}</span>
                    <span className="text-[10px] text-[#6b6358]">/10</span>
                  </div>
                  <div className="w-full h-1 rounded-full bg-[rgba(212,162,78,0.08)] mt-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${day.energyScore >= 8 ? "energy-bar" : "bg-[rgba(212,162,78,0.4)]"}`}
                      style={{ width: `${day.energyScore * 10}%` }}
                    />
                  </div>
                </motion.div>
              ))}
            </div>

            {/* ═══ HOW TO USE ═══ */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-4"
            >
              <h3 className="text-xl sm:text-2xl font-bold mb-2">
                <span className="gold-gradient-text">Cómo usar el Flujo del Día</span>
              </h3>
              <p className="text-[#a09888] text-sm mb-8">
                Guía para aprovechar al máximo esta herramienta de planificación consciente
              </p>
            </motion.div>

            <div className="premium-card rounded-2xl p-6 sm:p-8 mb-6">
              <p className="text-[#f5f0e8] text-sm leading-relaxed mb-8">
                El Flujo del Día no pretende decidir por ti. Es una herramienta simbólica de planificación consciente.
                Observa la fase lunar, el signo de la Luna y las recomendaciones prácticas para elegir mejor dónde poner tu energía.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  {
                    title: "Fase lunar",
                    desc: "La fase lunar representa el momento del ciclo en el que nos encontramos. La Luna Nueva es momento de iniciar, la Creciente de construir, la Llena de culminar y la Menguante de soltar. Cada fase tiene una cualidad energética que puede orientar tus prioridades y tu forma de actuar."
                  },
                  {
                    title: "Signo lunar",
                    desc: "El signo en el que se encuentra la Luna colorea la energía emocional del día. Cada signo tiene temas asociados: Aries habla de acción, Tauro de estabilidad, Géminis de comunicación, Cáncer de emociones, y así sucesivamente. No determina nada, pero puede ayudarte a elegir dónde poner tu atención."
                  },
                  {
                    title: "Combinar fase y signo",
                    desc: "La combinación de la fase lunar con el signo crea una energía única cada día. Una Luna Creciente en Libra favorece las relaciones y los acuerdos, mientras que una Luna Creciente en Virgo favorece el orden y la productividad. Observa ambas dimensiones para una planificación más consciente."
                  },
                  {
                    title: "Cómo usar la app cada mañana",
                    desc: "Cada mañana, consulta el panel del día. Observa la fase lunar, el signo y las recomendaciones. No se trata de seguir una regla, sino de usar esta información como una brújula para decidir conscientemente dónde poner tu energía. Elige las actividades favorecidas y respeta lo que conviene evitar."
                  },
                ].map((item, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[rgba(212,162,78,0.1)] flex items-center justify-center mt-0.5">
                      <Star className="w-3 h-3 text-[#d4a24e]" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-[#f5f0e8] mb-1">{item.title}</h4>
                      <p className="text-xs text-[#a09888] leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ═══ COMING SOON ═══ */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-8 mt-20"
            >
              <h3 className="text-xl sm:text-2xl font-bold mb-2">
                <span className="gold-gradient-text">Próximamente</span>
              </h3>
              <p className="text-[#a09888] text-sm">
                Funciones que estamos preparando para ti
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-20">
              {COMING_SOON.map((item, i) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="premium-card rounded-xl p-5"
                >
                  <span className="text-2xl block mb-3">{item.emoji}</span>
                  <h4 className="text-sm font-semibold text-[#f5f0e8] mb-1">{item.title}</h4>
                  <p className="text-xs text-[#a09888] leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* ═══ FOOTER ═══ */}
      <footer className="border-t border-[rgba(212,162,78,0.08)] py-12 px-4 mt-auto">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-[#f5f0e8]/60 text-sm italic mb-6">
            &ldquo;No se trata de predecir tu destino. Se trata de caminar con más consciencia.&rdquo;
          </p>
          <div className="flex items-center justify-center gap-2 mb-2">
            <Moon className="w-5 h-5 text-[#d4a24e]" />
            <span className="gold-gradient-text font-bold">Flujo del Día</span>
          </div>
          <p className="text-[#6b6358] text-xs">
            Herramienta de planificación consciente. No pretende predecir el futuro ni reemplazar tu criterio.
          </p>
          <p className="text-[#6b6358] text-xs mt-2">
            Hecho con <span className="text-[#d4a24e]">amor</span> por{" "}
            <a
              href="https://tonireal.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="gold-gradient-text font-semibold hover:opacity-80 transition-opacity"
            >
              Toni Real
            </a>
          </p>
        </div>
      </footer>

      {/* ═══ WHATSAPP FLOATING BUTTON ═══ */}
      <WhatsAppFab />
    </div>
  );
}