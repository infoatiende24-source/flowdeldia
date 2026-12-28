"use client";

import { useId, useRef, useState } from "react";
import { ARCANA, TAROT_THEMES, drawArcana, selectArcano, themeDetails, positionDetails, reflectionText, integratedReading, tarotReadingQuestion, type Arcano, type TarotMode, type TarotCount, type TarotTheme } from "@/lib/tarot-deck";
import { aprendizImage } from "@/lib/tarot-aprendiz-images";
import "./tarot-panel.css";

type Setup = { mode: TarotMode; count: TarotCount; theme: TarotTheme; intention: string };
type Reading = Setup & { cards: number[]; revealed: number; phase: "choose" | "reveal" };
type TarotPanelProps = { onReflect?: (text: string) => void; onAsk?: (text: string) => void };

function ArcanoArt({ card, back = false }: { card?: Arcano; back?: boolean }) {
  const [failed,setFailed]=useState(false);
  const image=card && aprendizImage(card.id);
  if (!back && image && !failed) return <div className="tp-original"><img src={image} alt={card.name + " · Tarot del Aprendiz"} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={()=>setFailed(true)}/></div>;
  const i = card?.id ?? 0;
  return (
    <div className={"tp-art" + (back ? " tp-art-back" : "")} aria-hidden="true">
      <svg viewBox="0 0 120 150" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">
        <rect x="7" y="7" width="106" height="136" rx="8" stroke="currentColor" strokeOpacity=".62"/>
        <rect x="13" y="13" width="94" height="124" rx="5" stroke="currentColor" strokeOpacity=".21"/>
        <path d="M17 33L33 17M87 17L103 33M103 117L87 133M33 133L17 117" stroke="currentColor" strokeOpacity=".55"/>
        <circle cx="60" cy="74" r="36" stroke="currentColor" strokeOpacity=".38"/>
        <circle cx="60" cy="74" r="28" stroke="currentColor" strokeDasharray={back ? "3 5" : "1 5"} strokeOpacity=".72"/>
        <g transform={`rotate(${back ? 0 : (i * 17) % 180} 60 74)`}>
          <path d="M60 26L84 50L108 74L84 98L60 122L36 98L12 74L36 50Z" stroke="currentColor" strokeOpacity=".4"/>
          <path d="M60 42L88 91L32 91Z" stroke="currentColor" strokeOpacity=".48"/>
        </g>
        {back ? (
          <g><path d="M60 54L65 67L78 74L65 80L60 94L55 80L42 74L55 67Z" fill="currentColor"/><circle cx="60" cy="74" r="22" stroke="currentColor" strokeOpacity=".42"/></g>
        ) : (
          <g>
            <text x="60" y="31" textAnchor="middle" fill="currentColor" fontSize="10" letterSpacing="2">{card?.numeral}</text>
            <text x="60" y="88" textAnchor="middle" fill="currentColor" fontSize="42" fontFamily="Georgia, serif">{card?.symbol}</text>
            <circle cx="60" cy="117" r="2" fill="currentColor"/>
          </g>
        )}
      </svg>
    </div>
  );
}

export default function TarotPanel({ onReflect, onAsk }: TarotPanelProps) {
  const titleId = useId();
  const modeName = useId();
  const countName = useId();
  const [setup, setSetup] = useState<Setup>({ mode: "random", count: 1, theme: "general", intention: "" });
  const [reading, setReading] = useState<Reading | null>(null);
  const [notice, setNotice] = useState("");
  const [family,setFamily]=useState("all");
  const [cardSearch,setCardSearch]=useState("");
  const normalize=(text:string)=>text.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  const visibleCards=ARCANA.filter(card=>(family==="all"||(family==="major"?card.id<22:card.name.endsWith(family))) && normalize(card.name).includes(normalize(cardSearch.trim())));
  const headingRef = useRef<HTMLHeadingElement>(null);
  const theme = themeDetails(reading?.theme ?? setup.theme);
  const stage = reading ? (reading.phase === "choose" ? 2 : 3) : 1;
  const complete = !!reading && reading.phase === "reveal" && reading.revealed === reading.count;
  const interpretation=complete&&reading?integratedReading(reading.cards,reading.theme):null;

  function moveFocus() {
    // Programmatic focus announces the next step to keyboard and screen-reader users.
    window.requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }));
  }
  function prepare() {
    const clean = { ...setup, intention: setup.intention.trim() };
    setFamily("all");setCardSearch("");
    setReading({ ...clean, cards: setup.mode === "random" ? drawArcana(setup.count) : [], revealed: 0, phase: setup.mode === "random" ? "reveal" : "choose" });
    setNotice("");
    moveFocus();
  }
  function toggleCard(id: number) {
    setReading(current => current?.phase === "choose" ? { ...current, cards: selectArcano(current.cards, id, current.count) } : current);
  }
  function confirmSelection() {
    if (!reading || reading.phase !== "choose" || reading.cards.length !== reading.count) return;
    setReading({ ...reading, phase: "reveal", revealed: reading.mode==="physical"?reading.count:0 });
    moveFocus();
  }
  function revealNext() {
    setReading(current => current?.phase === "reveal" && current.revealed < current.count ? { ...current, revealed: current.revealed + 1 } : current);
    setNotice("");
  }
  function restart() {
    // No implicit redraw; the user must choose to begin a new exercise.
    setReading(null);
    setNotice("");
    moveFocus();
  }
  function sendToReflection() {
    if (!reading || !complete || !onReflect) return;
    onReflect(reflectionText(reading.cards, reading.count, reading.mode, reading.theme, reading.intention));
    setNotice("Lectura llevada al espacio de reflexión. El diario no se guarda automáticamente.");
  }

  return (
    <section className="tp-panel" aria-labelledby={titleId}>
      <div className="tp-intro">
        <span className="tp-kicker">TAROT DEL APRENDIZ · 78 ARCANOS</span>
        <h2 id={titleId}>Una lectura, tres miradas</h2>
        <p>Formula tu pregunta y revela las cartas originales de Toni Real. Explora una tendencia predictiva simbólica, una mirada evolutiva y una reflexión de autocuidado, sin convertir las posibilidades en certezas.</p>
      </div>
      <ol className="tp-steps" aria-label="Pasos de la lectura">
        <li aria-current={stage === 1 ? "step" : undefined} className={stage >= 1 ? "tp-step-active" : ""}><span>1</span> Intención</li>
        <li aria-current={stage === 2 ? "step" : undefined} className={stage >= 2 ? "tp-step-active" : ""}><span>2</span> Cartas</li>
        <li aria-current={stage === 3 ? "step" : undefined} className={stage >= 3 ? "tp-step-active" : ""}><span>3</span> Reflexión</li>
      </ol>

      {!reading && (
        <div className="tp-surface">
          <h3 ref={headingRef} tabIndex={-1}>¿Qué deseas explorar hoy?</h3>
          <div className="tp-setup-grid">
            <label className="tp-field">
              <span>Área de tu vida</span>
              <select value={setup.theme} onChange={event => setSetup(old => ({ ...old, theme: event.target.value as TarotTheme }))}>
                {TAROT_THEMES.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
            <label className="tp-field tp-intention">
              <span>Intención o pregunta <small>opcional</small></span>
              <textarea rows={2} maxLength={280} value={setup.intention} placeholder="Por ejemplo, ¿qué puedo cuidar en este momento?" onChange={event => setSetup(old => ({ ...old, intention: event.target.value }))}/>
              <small>Tu texto no se envía al hacer la tirada. Si eliges personalizarla, podrás revisar la pregunta antes de autorizar su envío. Evita datos íntimos y de terceros.</small>
            </label>
          </div>
          <fieldset className="tp-choices">
            <legend>¿Cómo quieres elegir las cartas?</legend>
            <label className="tp-choice">
              <input type="radio" name={modeName} checked={setup.mode === "random"} onChange={() => setSetup(old => ({ ...old, mode: "random" }))}/>
              <span><strong>Al azar</strong><small>La aplicación baraja los 78 arcanos y selecciona sin repetir. No es un mensaje del destino.</small></span>
            </label>
            <label className="tp-choice">
              <input type="radio" name={modeName} checked={setup.mode === "conscious"} onChange={() => setSetup(old => ({ ...old, mode: "conscious" }))}/>
              <span><strong>Elección consciente</strong><small>Escoges el arcano por su nombre e ilustración. Aquí no interviene el azar.</small></span>
            </label>
            <label className="tp-choice">
              <input type="radio" name={modeName} checked={setup.mode === "physical"} onChange={() => setSetup(old => ({ ...old, mode: "physical" }))}/>
              <span><strong>Ya he sacado mis cartas</strong><small>Registra las cartas de tu baraja física en el mismo orden. No se realizará otra tirada; de momento se interpretan al derecho.</small></span>
            </label>
          </fieldset>
          <fieldset className="tp-choices">
            <legend>¿Cuántas cartas?</legend>
            <label className="tp-choice"><input type="radio" name={countName} checked={setup.count === 1} onChange={() => setSetup(old => ({ ...old, count: 1 }))}/><span><strong>Una carta</strong><small>Un tema para mirar con atención.</small></span></label>
            <label className="tp-choice"><input type="radio" name={countName} checked={setup.count === 2} onChange={() => setSetup(old => ({ ...old, count: 2 }))}/><span><strong>Dos cartas</strong><small>Situación actual y tendencia posible.</small></span></label>
            <label className="tp-choice"><input type="radio" name={countName} checked={setup.count === 3} onChange={() => setSetup(old => ({ ...old, count: 3 }))}/><span><strong>Tres cartas</strong><small>Situación · Aprendizaje · Dirección.</small></span></label>
          </fieldset>
          <div className="tp-context"><strong>{theme.name}</strong><p>{theme.cue}</p></div>
          <button type="button" className="tp-primary" onClick={prepare}>{setup.mode === "random" ? "Barajar y preparar mi lectura" : setup.mode==="physical" ? "Registrar mis cartas físicas" : "Elegir mis arcanos"} <span aria-hidden="true">→</span></button>
        </div>
      )}

      {reading && (
        <div className="tp-surface">
          <div className="tp-reading-header">
            <div className="tp-badges">
              <span>{reading.mode === "random" ? "Selección aleatoria" : reading.mode==="physical" ? "Tirada física registrada" : "Selección consciente"}</span><span>{reading.count === 1 ? "1 arcano" : reading.count+" arcanos"}</span><span>{theme.name}</span>
            </div>
            <button type="button" className="tp-secondary" onClick={restart}>Empezar nueva lectura</button>
          </div>
          {reading.intention && <p className="tp-intention-display"><strong>Tu intención:</strong> {reading.intention}</p>}

          {reading.phase === "choose" && (
            <>
              <h3 ref={headingRef} tabIndex={-1}>{reading.mode==="physical"?"Registra":"Escoge"} {reading.count === 1 ? "un arcano" : reading.count+" arcanos"}</h3>
              <p>{reading.mode==="physical"?"Selecciona las cartas exactamente en el orden en que salieron de tu baraja física. La aplicación no barajará ni elegirá otras.":"El orden en que los selecciones determina su posición. Puedes desmarcar una carta antes de confirmar."}</p>
              <p className="tp-counter" role="status">{reading.cards.length} de {reading.count} seleccionados.</p>
              <div className="tp-filter"><label className="tp-field"><span>Familia de cartas</span><select value={family} onChange={e=>setFamily(e.target.value)}><option value="all">Todos los arcanos</option><option value="major">Arcanos mayores</option>{["Bastos","Copas","Espadas","Oros"].map(suit=><option key={suit} value={suit}>{suit}</option>)}</select></label><label className="tp-field"><span>Buscar por nombre</span><input value={cardSearch} onChange={e=>setCardSearch(e.target.value)} placeholder="Ej. El Mago, de Copas"/></label></div>
              {reading.cards.length>0&&<p className="tp-fine">Seleccionadas: {reading.cards.map(id=>ARCANA[id].name).join(" · ")}</p>}
              {visibleCards.length===0&&<p>No hay cartas que coincidan con el filtro.</p>}
              <div className="tp-deck" aria-label="Cartas del Tarot del Aprendiz">
                {visibleCards.map(card => {
                  const order = reading.cards.indexOf(card.id);
                  const chosen = order !== -1;
                  return <button key={card.id} type="button" className={"tp-card-select" + (chosen ? " tp-selected" : "")} aria-pressed={chosen} disabled={!chosen && reading.cards.length >= reading.count} onClick={() => toggleCard(card.id)}>
                    <ArcanoArt card={card}/><small>{card.numeral}</small><strong>{card.name}</strong><span>{chosen ? "Posición " + (order + 1) : card.keyword}</span>
                  </button>;
                })}
              </div>
              <button type="button" className="tp-primary" disabled={reading.cards.length !== reading.count} onClick={confirmSelection}>Confirmar y explorar las cartas <span aria-hidden="true">→</span></button>
            </>
          )}

          {reading.phase === "reveal" && (
            <>
              <h3 ref={headingRef} tabIndex={-1}>{reading.mode==="physical"?"Tus cartas físicas": "Revela "+(reading.count === 1 ? "tu arcano" : "tus arcanos, uno a uno")}</h3>
              <p>{reading.mode === "random" ? "Las cartas ya se han seleccionado al azar, sin repetir. No cambiaremos la tirada al revelarlas." : reading.mode==="physical"?"Estas son exactamente las cartas físicas que has registrado, en su orden original.":"Estas son las cartas que has decidido conscientemente explorar."}</p>
              <div className={"tp-spread" + (reading.count === 1 ? " tp-spread-single" : reading.count===2?" tp-spread-double":"")}>
                {reading.cards.map((id, index) => {
                  const card = ARCANA.find(item => item.id === id);
                  if (!card) return null;
                  const revealed = index < reading.revealed;
                  const position = positionDetails(reading.count, index);
                  return <article className={"tp-spread-card" + (revealed ? " tp-revealed" : "")} key={id} aria-label={position.label + (revealed ? ": " + card.name : ", sin revelar")}>
                    <h4>{position.label}</h4>
                    {revealed ? <>
                      <ArcanoArt card={card}/><span className="tp-keyword">{card.keyword} · {card.numeral}</span>
                      <h5>{card.name}</h5><p>{card.meaning}</p>
                      
                    </> : <>
                      <ArcanoArt back/><p className="tp-covered-text">Carta preparada</p>
                      <button type="button" className="tp-secondary tp-reveal-button" disabled={index !== reading.revealed} onClick={revealNext}>{index === reading.revealed ? "Revelar carta" : "Revela la anterior primero"}</button>
                    </>}
                  </article>;
                })}
              </div>
              <p className="tp-counter" role="status">{reading.revealed} de {reading.count} cartas reveladas.</p>
              {complete && interpretation && (
                <div className="tp-complete">
                  <span className="tp-kicker">LECTURA INTEGRAL · GUÍA AUTOMÁTICA</span>
                  <h3>Respuesta esencial</h3><p>{interpretation.essential}</p>
                  <div className="tp-reading-block"><h4>01 · Hacia dónde podría evolucionar</h4><p>{interpretation.predictive}</p></div>
                  <div className="tp-reading-block"><h4>02 · Qué puedes aprender</h4><p>{interpretation.evolutionary}</p></div>
                  <div className="tp-reading-block"><h4>03 · Integración y autocuidado</h4><p>{interpretation.therapeutic}</p></div>
                  <p><strong>Tu pregunta final:</strong> {interpretation.reflection}</p>
                  {onReflect && <button type="button" className="tp-primary" onClick={sendToReflection}>Llevar a mi reflexión <span aria-hidden="true">→</span></button>}
                  {onAsk && <button type="button" className="tp-secondary" onClick={()=>onAsk(tarotReadingQuestion(reading.cards,reading.count,reading.mode,reading.theme,reading.intention))}>Personalizar esta lectura con mi acompañante →</button>}
                  <p className="tp-fine">Si decides llevarla a tu diario, podrás revisar el texto antes de guardarlo.</p>
                  {notice && <p role="status" className="tp-notice">{notice}</p>}
                </div>
              )}
            </>
          )}
        </div>
      )}
      <p className="tp-footer">Tarot del Aprendiz · Baraja original de Toni Real. Esta primera lectura utiliza interpretaciones estructuradas, no IA. La personalización generativa es opcional; nada de lo que escribas se envía al proveedor sin consentimiento. La mirada de autocuidado no constituye terapia clínica.</p>
    </section>
  );
}
