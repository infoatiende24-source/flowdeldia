export const DIMENSIONS = [
  { key: "espiritu", name: "Espíritu", title: "Lo que quieres cultivar", description: "Detente un momento y escucha tu intención. ¿Qué merece tu atención ahora?", question: "¿Qué quiero cultivar y qué sentido tiene para mí?", placeholder: "Quiero dar espacio a… porque para mí importa…" },
  { key: "aire", name: "Aire", title: "Lo que te cuentas", description: "Un pensamiento puede sentirse muy real. Observa la historia que aparece y los hechos que la sostienen.", question: "¿Qué me estoy contando sobre esta situación?", placeholder: "Me estoy diciendo que…" },
  { key: "agua", name: "Agua", title: "Lo que se mueve en ti", description: "Puedes reconocer una emoción sin tener que explicarla, corregirla o justificarla.", question: "¿Qué estoy sintiendo y qué necesita atención?", placeholder: "Ahora siento… y me gustaría dar espacio a…" },
  { key: "fuego", name: "Fuego", title: "La voluntad se hace acción", description: "Escucha tu deseo y elige cómo actuar. Un primer gesto puede ser pequeño y valioso.", question: "¿Qué acción estoy dispuesto a realizar?", placeholder: "Mi primera acción será… Puedo empezar por…" },
  { key: "tierra", name: "Tierra", title: "Darle un lugar en lo cotidiano", description: "Concreta tu acción en tiempo, recursos y cuidados. Reconoce lo que depende de ti y lo que no.", question: "¿Cuándo lo haré, con qué cuento y cómo reconoceré el avance?", placeholder: "Lo haré… Cuento con… Sabré que he avanzado cuando…" },
] as const;

export type DimensionKey = (typeof DIMENSIONS)[number]["key"];
export type JournalAnswers = Record<DimensionKey, string>;
export type JournalDraft = { situation: string; answers: JournalAnswers };
export type JournalEntry = JournalDraft & {
  id: string;
  createdAt: string;
  updatedAt: string;
};
export const JOURNAL_VERSION = 1;
export const MAX_TEXT_LENGTH = 10000;
export const MAX_ENTRIES = 1000;

export function journalStorageKey(scopeId = "personal"): string {
  if (!/^[\w-]{1,60}$/.test(scopeId)) throw new Error("Perfil local no válido");
  return `nexo.reflejo.journal.v1.${scopeId}`;
}

export function emptyDraft(): JournalDraft {
  return { situation: "", answers: { espiritu: "", aire: "", agua: "", fuego: "", tierra: "" } };
}

export function hasText(draft: JournalDraft): boolean {
  return !!draft.situation.trim() || DIMENSIONS.some(d => !!draft.answers[d.key].trim());
}

export function draftFromEntry(entry: JournalEntry): JournalDraft {
  return { situation: entry.situation, answers: { ...entry.answers } };
}

export function sortEntries(entries: JournalEntry[]): JournalEntry[] {
  return [...entries].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

function isObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
function isText(value: unknown): value is string {
  return typeof value === "string" && value.length <= MAX_TEXT_LENGTH;
}
function isIso(value: unknown): value is string {
  return typeof value === "string" && !Number.isNaN(Date.parse(value)) &&
    new Date(value).toISOString() === value;
}

function parseEntry(value: unknown): JournalEntry {
  if (!isObject(value) || typeof value.id !== "string" ||
      !/^[\w-]{1,100}$/.test(value.id) ||
      !isIso(value.createdAt) || !isIso(value.updatedAt) ||
      value.updatedAt < value.createdAt || !isText(value.situation) ||
      !isObject(value.answers)) throw new Error("Registro no válido");

  const answers = {} as JournalAnswers;
  for (const { key } of DIMENSIONS) {
    const answer = value.answers[key];
    if (!isText(answer)) throw new Error("Respuesta no válida");
    answers[key] = answer;
  }
  return { id: value.id, createdAt: value.createdAt, updatedAt: value.updatedAt, situation: value.situation, answers };
}

// No recuperación automática de un formato desconocido: evita pisar datos previos.
export function parseJournal(raw: string | null): JournalEntry[] {
  if (raw === null) return [];
  const data: unknown = JSON.parse(raw);
  if (!isObject(data) || data.version !== JOURNAL_VERSION ||
      !Array.isArray(data.entries) || data.entries.length > MAX_ENTRIES) {
    throw new Error("El formato del diario no es compatible");
  }
  const entries = data.entries.map(parseEntry);
  if (new Set(entries.map(e => e.id)).size !== entries.length) throw new Error("Registros duplicados");
  return sortEntries(entries);
}

export function serializeJournal(entries: JournalEntry[]): string {
  return JSON.stringify({ version: JOURNAL_VERSION, entries: sortEntries(entries) }, null, 2);
}

export function upsertEntry(entries: JournalEntry[], draft: JournalDraft, id: string, timestamp: string): JournalEntry[] {
  if (!hasText(draft)) throw new Error("La reflexión está vacía");
  const previous = entries.find(e => e.id === id);
  const updatedAt = previous && previous.updatedAt > timestamp ? previous.updatedAt : timestamp;
  const entry = parseEntry({ ...draft, id, createdAt: previous?.createdAt ?? timestamp, updatedAt });
  const result = sortEntries([...entries.filter(e => e.id !== id), entry]);
  if (result.length > MAX_ENTRIES) throw new Error("Límite local alcanzado: exporta y libera espacio");
  return result;
}

export function exportText(entries: JournalEntry[]): string {
  return ["EL REFLEJO — Mi diario de reflexiones", ...sortEntries(entries).map(entry => [
    `Fecha: ${new Date(entry.createdAt).toLocaleString("es-ES")}`,
    `Última edición: ${new Date(entry.updatedAt).toLocaleString("es-ES")}`,
    entry.situation ? `Situación: ${entry.situation}` : "",
    ...DIMENSIONS.filter(d => !!entry.answers[d.key]).map(d => `${d.name} — ${d.question}\n${entry.answers[d.key]}`),
  ].filter(Boolean).join("\n\n"))].join("\n\n──────────\n\n");
}
