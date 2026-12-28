"use client";

import { useEffect, useRef, useState } from "react";
import {
  DIMENSIONS, MAX_TEXT_LENGTH, draftFromEntry, emptyDraft, exportText, hasText,
  journalStorageKey, parseJournal, serializeJournal, upsertEntry,
  type JournalDraft, type JournalEntry,
} from "@/lib/reflejo-journal";

interface ReflejoJournalProps {
  brandName?: string;
  dateLabel?: string;
  initialPrompt?: string;
  scopeId?: string;
  onDirtyChange?: (dirty: boolean) => void;
}

const accent = "text-[var(--pilot-accent,#d4a24e)]";
const button = "rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-stone-100 transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 disabled:cursor-not-allowed disabled:opacity-40";
const primary = "rounded-xl bg-[var(--pilot-accent,#d4a24e)] px-4 py-2.5 text-sm font-semibold text-black transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 disabled:cursor-not-allowed disabled:opacity-40";
const field = "w-full rounded-xl border border-white/15 bg-black/30 px-4 py-3 text-stone-100 placeholder:text-stone-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300";
const panel = "rounded-2xl border border-white/10 bg-[#181717] p-5 sm:p-8";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("es-ES", { dateStyle: "long", timeStyle: "short" });
}

function downloadFile(content: string, type: string, extension: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `mi-reflejo-${new Date().toISOString().slice(0, 10)}.${extension}`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ReflejoJournal({ brandName = "El Reflejo", dateLabel, initialPrompt, scopeId = "personal", onDirtyChange }: ReflejoJournalProps) {
  const [draft, setDraft] = useState<JournalDraft>(emptyDraft);
  const [index, setIndex] = useState(0);
  const [review, setReview] = useState(false);
  const [seconds, setSeconds] = useState<number | null>(null);
  const [consent, setConsent] = useState(false);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [editing, setEditing] = useState<JournalEntry | null>(null);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);

  const dimension = DIMENSIONS[index];
  const dirty = editing ? serializeDraft(draft) !== serializeDraft(draftFromEntry(editing)) : hasText(draft);

  useEffect(() => { onDirtyChange?.(dirty); }, [dirty, onDirtyChange]);

  useEffect(() => {
    if (seconds === null || seconds === 0) return;
    const timeout = window.setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => window.clearTimeout(timeout);
  }, [seconds]);

  // A journal displayed in another tab may change. Don't expose entries unless already opened.
  useEffect(() => {
    if (!historyOpen) return;
    function refresh(event: StorageEvent) {
      try {
        if (event.key === null || event.key === journalStorageKey(scopeId)) {
          setEntries(parseJournal(window.localStorage.getItem(journalStorageKey(scopeId))));
        }
      } catch {
        setError("No se pudo leer el historial local actualizado. No se han alterado tus datos.");
      }
    }
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, [historyOpen, scopeId]);

  function readLocal() {
    return parseJournal(window.localStorage.getItem(journalStorageKey(scopeId)));
  }

  function storeLocal(next: JournalEntry[]) {
    const key = journalStorageKey(scopeId);
    if (next.length) window.localStorage.setItem(key, serializeJournal(next));
    else window.localStorage.removeItem(key);
    setEntries(next);
  }

  function clearDraft() {
    setDraft(emptyDraft());
    setEditing(null);
    setIndex(0);
    setReview(false);
    setConsent(false);
    setSeconds(null);
  }

  function navigate(step: number) {
    setIndex(step);
    setReview(false);
    setSeconds(null);
    requestAnimationFrame(() => heading.current?.focus());
  }

  function openReview() {
    setReview(true);
    setSeconds(null);
    requestAnimationFrame(() => heading.current?.focus());
  }

  function save() {
    setError("");
    setFeedback("");
    if (!consent || !hasText(draft)) return;
    try {
      const current = readLocal();
      const saved = editing && current.find(e => e.id === editing.id);
      if (editing && (!saved || serializeJournal([saved]) !== serializeJournal([editing]))) {
        setError("Esta reflexión se ha modificado o eliminado en otro lugar. Conserva tu borrador y abre la versión más reciente antes de volver a editar.");
        return;
      }
      const id = editing?.id ?? window.crypto.randomUUID();
      const next = upsertEntry(current, draft, id, new Date().toISOString());
      storeLocal(next);
      setHistoryOpen(true);
      clearDraft();
      setFeedback(editing ? "Cambios guardados en este navegador." : "Reflexión guardada en este navegador. Puedes encontrarla en tu historia.");
    } catch {
      setError("No se ha podido guardar. Tu borrador sigue aquí. El almacenamiento puede estar bloqueado, lleno o contener un formato incompatible.");
    }
  }

  function openHistory() {
    setError("");
    try {
      setEntries(readLocal());
      setHistoryOpen(true);
    } catch {
      setError("No se pudo abrir el diario local. No se ha tocado su contenido.");
    }
  }

  function edit(entry: JournalEntry) {
    if (dirty && !window.confirm("Tienes un borrador sin guardar. ¿Descartarlo para editar esta reflexión?")) return;
    setError("");
    setEditing(entry);
    setDraft(draftFromEntry(entry));
    setConsent(false);
    setFeedback("Estás editando una reflexión guardada. Tus cambios no se aplicarán hasta que decidas guardarlos.");
    navigate(0);
    document.getElementById("reflejo")?.scrollIntoView({ behavior: "auto" });
  }

  function remove(id?: string) {
    const message = id ? "¿Eliminar esta reflexión del historial local? Esta acción no se puede deshacer." :
      "¿Eliminar todas las reflexiones de este perfil en este navegador? No podrás deshacerlo. Los archivos que hayas exportado no se eliminan.";
    if (!window.confirm(message)) return;
    setError("");
    try {
      const current = readLocal();
      storeLocal(id ? current.filter(entry => entry.id !== id) : []);
      if (editing && (!id || id === editing.id)) {
        // Preserve the text as an unsaved draft, not as a reference to a deleted entry.
        setEditing(null);
        setConsent(false);
        setFeedback("Historial actualizado. El texto que editabas queda como borrador sin guardar.");
      } else {
        setFeedback(id ? "Reflexión eliminada del historial local." : "Historial local eliminado.");
      }
    } catch {
      setError("No se pudo borrar el historial. No se han confirmado cambios.");
    }
  }

  function exportEntries(format: "json" | "txt") {
    setError("");
    try {
      const current = readLocal();
      if (!current.length) { setEntries([]); return; }
      downloadFile(format === "json" ? serializeJournal(current) : exportText(current),
        format === "json" ? "application/json;charset=utf-8" : "text/plain;charset=utf-8", format);
      setEntries(current);
      setFeedback("Archivo preparado para descargar. Contiene información personal: guárdalo donde solo tú tengas acceso.");
    } catch {
      setError("No se pudo preparar la descarga. Tus datos no se han modificado.");
    }
  }

  return <>
    <section id="reflejo" aria-labelledby="reflejo-heading" className="scroll-mt-24 py-10 text-stone-100 sm:py-16">
      <div className="mb-7 max-w-3xl">
        <p className={`mb-2 text-xs font-semibold uppercase tracking-[0.3em] ${accent}`}>{brandName} · cinco dimensiones</p>
        <h2 id="reflejo-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">Un momento para escucharte.</h2>
        <p className="mt-4 text-lg italic text-stone-300">Una IA que no piensa por ti. Te ayuda a descubrir cómo piensas cuando nadie piensa por ti.</p>
        <p className="mt-3 text-sm leading-relaxed text-stone-400">Este recorrido es una guía de reflexión con preguntas predefinidas, no una lectura de IA ni una evaluación. Puedes responder, omitir, volver o terminar cuando quieras.</p>
        {dateLabel && <p className={`mt-3 text-sm ${accent}`}>{dateLabel}</p>}
      </div>
      <div className={panel}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full border border-white/15 px-3 py-1 text-xs text-stone-300">
            {editing ? "Edición · cambios no guardados" : "Borrador · sin guardar"}
          </span>
          <button type="button" className={button} onClick={() => {
            if (!dirty || window.confirm("¿Descartar este borrador? Las reflexiones guardadas no se modificarán.")) {
              clearDraft(); setFeedback("Borrador reiniciado; no se ha modificado el historial."); setError("");
            }
          }}>{editing ? "Cancelar edición" : "Reiniciar borrador"}</button>
        </div>

        <label htmlFor="reflejo-situation" className="mb-2 block text-sm font-medium">¿Qué quieres explorar? <span className="font-normal text-stone-400">(opcional)</span></label>
        {initialPrompt && <div className="mb-3 rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-stone-300"><p>Una referencia para empezar: {initialPrompt}</p><button type="button" className={`${button} mt-2`} onClick={() => setDraft(prev => ({ ...prev, situation: prev.situation.includes(initialPrompt) ? prev.situation : [prev.situation.trim(), initialPrompt].filter(Boolean).join("\n\n").slice(0, MAX_TEXT_LENGTH) }))}>Incluir en mi borrador</button></div>}
        <textarea id="reflejo-situation" rows={3} className={field} maxLength={MAX_TEXT_LENGTH}
          placeholder="Una situación, una pregunta o algo que has vivido hoy…"
          value={draft.situation} onChange={event => setDraft(prev => ({ ...prev, situation: event.target.value }))} />

        <div className="reflejo-map-area">
          <div className="reflejo-five-map" role="group" aria-label="Mapa de las cinco dimensiones">
            <svg viewBox="0 0 200 200" className="reflejo-map-lines" aria-hidden="true">
              <circle cx="100" cy="100" r="95" fill="none" stroke="currentColor" strokeOpacity=".20" strokeWidth="1" />
              <path d="M100 6 L155 176 L10 70 L190 70 L45 176 Z" fill="none" stroke="currentColor" strokeOpacity=".45" strokeWidth="1.25" />
              <circle cx="100" cy="100" r="32" fill="#14110f" stroke="currentColor" strokeOpacity=".35" />
              <text x="100" y="96" textAnchor="middle" fill="currentColor" fontSize="13">Aquí.</text>
              <text x="100" y="111" textAnchor="middle" fill="currentColor" fontSize="13">Ahora.</text>
            </svg>
            {DIMENSIONS.map((item, i) => <button key={item.key} type="button" aria-pressed={!review && index === i}
              className={`reflejo-map-button reflejo-map-point-${i} ${!review && index === i ? "reflejo-map-active" : ""}`}
              onClick={() => navigate(i)}><span>{item.name}</span>{draft.answers[item.key].trim() && <small aria-label="Respondida">✓</small>}</button>)}
          </div>
          <div className="reflejo-map-copy">
            <p className={`text-xs uppercase tracking-widest ${accent}`}>Cinco dimensiones · una misma persona</p>
            <h3 className="mt-2 text-xl font-semibold">Todo empieza en ti.</h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-400">Toca una punta para explorarla o sigue el recorrido. Puedes detenerte cuando quieras, sin obligación de responder.</p>
            <button type="button" className={`${button} mt-4`} aria-pressed={review} onClick={openReview}>Ver mi reflejo</button>
          </div>
        </div>
        {!review ? <div>
          <p aria-live="polite" className={`text-xs uppercase tracking-widest ${accent}`}>{index + 1} de 5 · {dimension.name}</p>
          <h3 ref={heading} tabIndex={-1} className="mt-2 text-2xl font-semibold outline-none">{dimension.title}</h3>
          <p className="mt-3 mb-6 leading-relaxed text-stone-300">{dimension.description}</p>
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <button type="button" className={button} onClick={() => setSeconds(seconds === null || seconds === 0 ? 60 : null)}>
              {seconds !== null && seconds > 0 ? "Terminar pausa" : "Pausa de un minuto (opcional)"}
            </button>
            {seconds !== null && <span className={accent} role="timer" aria-label="Tiempo de pausa">{seconds === 0 ? "Pausa completada. Continúa a tu ritmo." : `${seconds} s`}</span>}
          </div>
          <label htmlFor="reflejo-answer" className="mb-2 block text-sm font-medium">{dimension.question}</label>
          <textarea id="reflejo-answer" rows={5} className={field} maxLength={MAX_TEXT_LENGTH} value={draft.answers[dimension.key]}
            placeholder={dimension.placeholder} onChange={event => setDraft(prev => ({ ...prev, answers: { ...prev.answers, [dimension.key]: event.target.value } }))} />
          <div className="mt-5 flex flex-wrap justify-between gap-3">
            <button type="button" className={button} onClick={() => navigate(index - 1)} disabled={index === 0}>Anterior</button>
            <button type="button" className={primary} onClick={() => index === DIMENSIONS.length - 1 ? openReview() : navigate(index + 1)}>
              {index === DIMENSIONS.length - 1 ? "Ver mi reflejo" : `Explorar ${DIMENSIONS[index + 1].name}`}
            </button>
          </div>
        </div> : <div>
          <h3 ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none">Lo que hoy puedes ver.</h3>
          <p className="my-3 text-sm text-stone-300">Estas son tus propias palabras, no conclusiones sobre ti. ¿Qué observas al poner juntas estas dimensiones?</p>
          {draft.situation.trim() && <p className="mb-4 whitespace-pre-wrap break-words rounded-xl border border-white/10 p-4 text-stone-200">{draft.situation}</p>}
          <div className="grid gap-3 sm:grid-cols-2">
            {DIMENSIONS.map((item, i) => <div key={item.key} className="rounded-xl border border-white/10 bg-black/20 p-4">
              <h4 className={`mb-2 font-semibold ${accent}`}>{item.name}</h4>
              <p className="whitespace-pre-wrap break-words text-sm text-stone-200">{draft.answers[item.key].trim() || "Sin respuesta."}</p>
              <button type="button" onClick={() => navigate(i)} className="mt-3 text-sm text-stone-300 underline underline-offset-4">Volver a {item.name}</button>
            </div>)}
          </div>
          <p className="mt-5 italic text-stone-300">¿Qué pequeño gesto quieres llevarte de este recorrido, si hay alguno?</p>
        </div>}

        <div className="mt-8 border-t border-white/10 pt-5">
          <h3 className="font-semibold">Tú decides qué conservar.</h3>
          <p className="mt-2 text-sm leading-relaxed text-stone-400">Nada de lo que escribas aquí se guarda ni se envía automáticamente. En la guía de IA opcional, solo se comparten los extractos de reflexiones guardadas que tú selecciones, revises y autorices expresamente. Si eliges guardar, queda en el almacenamiento local de este navegador y perfil, sin cifrado propio. Evita información íntima o sensible en dispositivos compartidos. Borrar los datos del navegador, usar otro dispositivo o navegar en modo privado puede hacer que pierdas las reflexiones. Puedes exportarlas cuando quieras.</p>
          <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-stone-200">
            <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-amber-500" checked={consent} onChange={e => setConsent(e.target.checked)} />
            <span>Quiero guardar esta reflexión voluntariamente en este navegador y entiendo las limitaciones del almacenamiento local.</span>
          </label>
          <button type="button" onClick={save} disabled={!consent || !hasText(draft)} className={`mt-4 ${primary}`}>{editing ? "Guardar cambios" : "Guardar en mi historia"}</button>
        </div>
      </div>
      {feedback && <p role="status" className="mt-4 rounded-xl border border-green-400/20 bg-green-500/5 p-4 text-sm text-green-200">{feedback}</p>}
      {error && <p role="alert" className="mt-4 rounded-xl border border-red-300/20 bg-red-500/5 p-4 text-sm text-red-200">{error}</p>}
    </section>

    <section id="historia" aria-labelledby="historia-heading" className="scroll-mt-24 py-10 text-stone-100 sm:py-16">
      <p className={`mb-2 text-xs font-semibold uppercase tracking-[0.3em] ${accent}`}>Memoria voluntaria</p>
      <h2 id="historia-heading" className="text-3xl font-semibold tracking-tight">Mi historia.</h2>
      <p className="mb-6 mt-3 max-w-3xl text-sm leading-relaxed text-stone-400">Tu historia te pertenece. Revisa lo que has decidido guardar, corrígelo, expórtalo o elimínalo. Esta demostración conserva las reflexiones solo en este navegador: no es una memoria en la nube y no se sincroniza entre dispositivos.</p>
      <div className={panel}>
        {!historyOpen ? <>
          <p className="mb-3 text-sm text-stone-300">El historial permanece oculto hasta que decidas abrirlo. Esta ocultación no protege los datos de otras personas que tengan acceso al mismo perfil del navegador.</p>
          <button type="button" className={primary} onClick={openHistory}>Abrir mi historial local</button>
        </> : <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="font-medium">{entries.length} {entries.length === 1 ? "reflexión guardada" : "reflexiones guardadas"}</p>
            <button type="button" className={button} onClick={() => { setHistoryOpen(false); setEntries([]); }}>Ocultar historial</button>
          </div>
          {entries.length ? <>
            <div className="mb-6 flex flex-wrap gap-2">
              <button type="button" className={button} onClick={() => exportEntries("txt")}>Exportar texto</button>
              <button type="button" className={button} onClick={() => exportEntries("json")}>Exportar JSON</button>
              <button type="button" className={`${button} !text-red-200`} onClick={() => remove()}>Eliminar todo</button>
            </div>
            <ul className="space-y-3">
              {entries.map(entry => <li key={entry.id} className="rounded-xl border border-white/10 bg-black/20 p-4">
                <details>
                  <summary className="cursor-pointer break-words font-medium text-stone-100">
                    <time dateTime={entry.createdAt}>{formatDate(entry.createdAt)}</time>
                    {entry.situation.trim() ? ` · ${entry.situation.trim().slice(0, 80)}${entry.situation.trim().length > 80 ? "…" : ""}` : " · Reflexión"}
                  </summary>
                  {entry.updatedAt !== entry.createdAt && <p className="mt-2 text-xs text-stone-400">Editada: {formatDate(entry.updatedAt)}</p>}
                  {entry.situation.trim() && <p className="mt-4 whitespace-pre-wrap break-words text-sm text-stone-200">{entry.situation}</p>}
                  <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                    {DIMENSIONS.filter(item => entry.answers[item.key].trim()).map(item => <div key={item.key}>
                      <dt className={`font-semibold ${accent}`}>{item.name}</dt>
                      <dd className="whitespace-pre-wrap break-words text-sm text-stone-300">{entry.answers[item.key]}</dd>
                    </div>)}
                  </dl>
                </details>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" className={button} onClick={() => edit(entry)} aria-label={`Editar reflexión del ${formatDate(entry.createdAt)}`}>Editar</button>
                  <button type="button" className={`${button} !text-red-200`} onClick={() => remove(entry.id)} aria-label={`Eliminar reflexión del ${formatDate(entry.createdAt)}`}>Eliminar</button>
                </div>
              </li>)}
            </ul>
          </> : <p className="text-sm text-stone-400">Todavía no hay reflexiones guardadas. Si quieres conservar una, puedes hacerlo desde El Reflejo.</p>}
        </>}
        {/* Duplicate feedback only in the open history area where actions are performed. */}
        {feedback && <p role="status" className="mt-4 text-sm text-green-200">{feedback}</p>}
        {error && <p role="alert" className="mt-4 text-sm text-red-200">{error}</p>}
      </div>
    </section>
  </>;
}

function serializeDraft(draft: JournalDraft) {
  return JSON.stringify(draft);
}
