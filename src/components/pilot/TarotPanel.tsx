"use client";

import { useId, useRef, useState } from "react";
import { ARCANA, TAROT_THEMES, drawArcana, selectArcano, themeDetails, positionDetails, reflectionText, type Arcano, type TarotMode, type TarotCount, type TarotTheme } from "@/lib/tarot-deck";
import "./tarot-panel.css";

type Setup = { mode: TarotMode; count: TarotCount; theme: TarotTheme; intention: string };
type Reading = Setup & { cards: number[]; revealed: number; phase: "choose" | "reveal" };
type TarotPanelProps = { onReflect?: (text: string) => void; onAsk?: (text: string) => void };

function ArcanoArt({ card, back = false }: { card?: Arcano; back?: boolean }) {
  // Original geometric symbols, not an image of any commercial tarot deck.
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
  const headingRef = useRef<HTMLHeadingElement>(null);
  const theme = themeDetails(reading?.theme ?? setup.theme);
  const stage = reading ? (reading.phase === "choose" ? 2 : 3) : 1;
  const complete = !!reading && reading.phase === "reveal" && reading.revealed === reading.count;

  function moveFocus() {
    // Programmatic focus announces the next step to keyboard and screen-reader users.
    window.requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }));
  }
  function prepare() {
    const clean = { ...setup, intention: setup.intention.trim() };
    setReading({ ...clean, cards: setup.mode === "random" ? drawArcana(setup.count) : [], revealed: 0, phase: setup.mode === "random" ? "reveal" : "choose" });
    setNotice("");
    moveFocus();
  }
  function toggleCard(id: number) {
    setReading(current => current?.phase === "choose" ? { ...current, cards: selectArcano(current.cards, id, current.count) } : current);
  }
  function confirmSelection() {
    if (!reading || reading.phase !== "choose" || reading.cards.length !== reading.count) return;
    setReading({ ...reading, phase: "reveal", revealed: 0 });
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
        <span className="tp-kicker">TAROT EVOLUTIVO · 22 ARCANOS MAYORES</span>
        <h2 id={titleId}>Un espejo para comprender</h2>
        <p>Elige una intención, descubre arcanos y explora qué significan para ti. Esta experiencia propone preguntas para reflexionar; no anuncia el futuro ni ofrece certezas sobre otras personas.</p>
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
              <small>Tu texto se queda en esta página mientras dura la lectura; evita datos íntimos o de terceras personas.</small>
            </label>
          </div>
          <fieldset className="tp-choices">
            <legend>¿Cómo quieres elegir las cartas?</legend>
            <label className="tp-choice">
              <input type="radio" name={modeName} checked={setup.mode === "random"} onChange={() => setSetup(old => ({ ...old, mode: "random" }))}/>
              <span><strong>Al azar</strong><small>La aplicación baraja los 22 arcanos y selecciona sin repetir. No es un mensaje del destino.</small></span>
            </label>
            <label className="tp-choice">
              <input type="radio" name={modeName} checked={setup.mode === "conscious"} onChange={() => setSetup(old => ({ ...old, mode: "conscious" }))}/>
              <span><strong>Elección consciente</strong><small>Escoges el arcano por su nombre y símbolo. Aquí no interviene el azar.</small></span>
            </label>
          </fieldset>
          <fieldset className="tp-choices">
            <legend>¿Cuántas cartas?</legend>
            <label className="tp-choice"><input type="radio" name={countName} checked={setup.count === 1} onChange={() => setSetup(old => ({ ...old, count: 1 }))}/><span><strong>Una carta</strong><small>Un tema para mirar con atención.</small></span></label>
            <label className="tp-choice"><input type="radio" name={countName} checked={setup.count === 3} onChange={() => setSetup(old => ({ ...old, count: 3 }))}/><span><strong>Tres cartas</strong><small>Observar · Comprender · Elegir.</small></span></label>
          </fieldset>
          <div className="tp-context"><strong>{theme.name}</strong><p>{theme.cue}</p></div>
          <button type="button" className="tp-primary" onClick={prepare}>{setup.mode === "random" ? "Barajar y preparar mi lectura" : "Elegir mis arcanos"} <span aria-hidden="true">→</span></button>
        </div>
      )}

      {reading && (
        <div className="tp-surface">
          <div className="tp-reading-header">
            <div className="tp-badges">
              <span>{reading.mode === "random" ? "Selección aleatoria" : "Selección consciente"}</span><span>{reading.count === 1 ? "1 arcano" : "3 arcanos"}</span><span>{theme.name}</span>
            </div>
            <button type="button" className="tp-secondary" onClick={restart}>Empezar nueva lectura</button>
          </div>
          {reading.intention && <p className="tp-intention-display"><strong>Tu intención:</strong> {reading.intention}</p>}

          {reading.phase === "choose" && (
            <>
              <h3 ref={headingRef} tabIndex={-1}>Escoge {reading.count === 1 ? "un arcano" : "tres arcanos"}</h3>
              <p>El orden en que los selecciones determina su posición. Puedes desmarcar una carta antes de confirmar.</p>
              <p className="tp-counter" role="status">{reading.cards.length} de {reading.count} seleccionados.</p>
              <div className="tp-deck" aria-label="Arcanos mayores">
                {ARCANA.map(card => {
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
              <h3 ref={headingRef} tabIndex={-1}>Revela {reading.count === 1 ? "tu arcano" : "tus arcanos, uno a uno"}</h3>
              <p>{reading.mode === "random" ? "Las cartas ya se han seleccionado al azar, sin repetir. No cambiaremos la tirada al revelarlas." : "Estas son las cartas que has decidido conscientemente explorar."}</p>
              <div className={"tp-spread" + (reading.count === 1 ? " tp-spread-single" : "")}>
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
                      <div className="tp-question"><strong>Para observarte</strong><p>{position.cue}</p><p>{card.question}</p></div>
                    </> : <>
                      <ArcanoArt back/><p className="tp-covered-text">Carta preparada</p>
                      <button type="button" className="tp-secondary tp-reveal-button" disabled={index !== reading.revealed} onClick={revealNext}>{index === reading.revealed ? "Revelar carta" : "Revela la anterior primero"}</button>
                    </>}
                  </article>;
                })}
              </div>
              <p className="tp-counter" role="status">{reading.revealed} de {reading.count} cartas reveladas.</p>
              {complete && (
                <div className="tp-complete">
                  <span className="tp-kicker">INTEGRAR LA EXPERIENCIA</span>
                  <h3>Del símbolo a la vida cotidiana</h3>
                  <p>{theme.cue}</p>
                  <p><strong>Una acción que puedes valorar:</strong> {theme.action}</p>
                  <p><strong>Tu pregunta final:</strong> ¿Qué significado encuentras en esta lectura y qué prefieres dejar abierto?</p>
                  {onReflect && <button type="button" className="tp-primary" onClick={sendToReflection}>Llevar a mi reflexión <span aria-hidden="true">→</span></button>}
                  {onAsk && <button type="button" className="tp-secondary" onClick={()=>onAsk("Mi lectura simbólica ("+(reading.mode==="random"?"azar":"elección consciente")+"): "+reading.cards.map((id,i)=>positionDetails(reading.count,i).label+": "+(ARCANA.find(c=>c.id===id)?.name||"")).join("; ")+". Tema: "+theme.name+". Profundiza en lo que puedo observar y una pregunta práctica, sin hacer predicciones.")}>Explorar tirada con mi acompañante →</button>}
                  <p className="tp-fine">Si decides llevarla a tu diario, podrás revisar el texto antes de guardarlo.</p>
                  {notice && <p role="status" className="tp-notice">{notice}</p>}
                </div>
              )}
            </>
          )}
        </div>
      )}
      <p className="tp-footer">Interpretaciones simbólicas escritas previamente · Sin IA, sin coste por consulta ni envío de tus notas a servicios externos. La lectura no sustituye tu criterio ni el asesoramiento profesional.</p>
    </section>
  );
}
