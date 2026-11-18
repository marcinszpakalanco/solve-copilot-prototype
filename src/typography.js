// Typography for every text Solve shows, written by people or by the model (Marcin, Nov 12, 2026, after Typograf:
// github.com/typograf). The same rules run on the sample copy, on model answers paragraph by paragraph, and in Figma.
// Dashes stay as written: Analyze Health writes ranges with "to" (3 to 6), and Serenity keeps its en dash in date
// ranges. Formats follow Serenity chapter 02 § Content formatting: a non-breaking space inside a date and between a
// time and its date (decision 34), one space between a number and its unit (as the SI writes it, made non-breaking),
// no space before %.
// The package itself could not be installed here, so these are its en-US rules that apply to Solve, as plain code.

const NBSP = ' ';

// Units as the SI and clinical style write them, after a number and one space.
const UNITS = [
  'mmol/L', 'µmol/L', 'umol/L', 'nmol/L', 'pmol/L', 'mol/L', 'g/L', 'mg/L', 'µg/L', 'ng/mL', 'pg/mL', 'mIU/L', 'IU/L', 'U/L', 'mEq/L',
  'mL/min/1.73 m²', 'mL/min', 'mmHg', 'bpm', 'kg/m²', 'kg', 'g', 'mg', 'µg', 'mcg', 'mL', 'L', 'cm', 'mm', 'm', 'km',
  '°C', 'kcal', 'kJ', 'ms', 's', 'min', 'h', 'KB', 'MB', 'GB', 'USD', 'EUR', 'CAD',
];
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const UNIT_RE = new RegExp(`(\\d) (${UNITS.sort((a, b) => b.length - a.length).map(esc).join('|')})(?![\\p{L}\\d])`, 'gu');
const MONTHS = 'Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec';

export function typeset(text) {
  if (!text) return text;
  let t = text;
  // Ellipsis: one character.
  t = t.replace(/\.\.\./g, '…');
  // Apostrophes inside and at the end of words, then quotes: opening after a space or a bracket, closing elsewhere.
  t = t.replace(/(\p{L})'(\p{L})/gu, '$1’$2').replace(/(\p{L}s)'(?=\s|$)/gu, '$1’');
  t = t.replace(/(^|[\s([{—–-])"/gu, '$1“').replace(/"/g, '”');
  t = t.replace(/(^|[\s([{—–-])'/gu, '$1‘').replace(/'/g, '’');
  // Numbers and units, n = 116, ×, ≥: kept together.
  t = t.replace(UNIT_RE, `$1${NBSP}$2`).replace(/1\.73 m²/g, `1.73${NBSP}m²`);
  t = t.replace(/(\d) %/g, '$1%');
  t = t.replace(/\b([nN]) = (\d)/g, `$1${NBSP}=${NBSP}$2`);
  t = t.replace(/(\d) (×|x) (\d)/g, `$1${NBSP}×${NBSP}$3`);
  // Dates and times (Serenity decision 34): Nov 12, 2026 and 9:30am Nov 12, 2026 never split.
  t = t.replace(new RegExp(`\\b(${MONTHS}) (\\d{1,2})(,?) (\\d{4})`, 'g'), `$1${NBSP}$2$3${NBSP}$4`);
  t = t.replace(new RegExp(`\\b(${MONTHS}) (\\d{1,2})\\b`, 'g'), `$1${NBSP}$2`);
  t = t.replace(new RegExp(`(\\d(?:am|pm)) (${MONTHS})`, 'g'), `$1${NBSP}$2`);
  // A short word (one or two letters) stays with the next word, and a short last word with the one before it.
  // Short words are lowercase (a, an, of, to, in) or "I" and "A"; capitals such as KB, BP or MI are not words to bind.
  const SHORT = /(^|[\s(“‘])(\p{Ll}{1,2}|I|A) (?=[\p{L}\d“‘(])/gu;
  t = t.replace(SHORT, `$1$2${NBSP}`).replace(SHORT, `$1$2${NBSP}`); // twice for "is a" in a row
  t = t.replace(/ (\p{L}{1,3}[.!?…:;]?)(?=\n|$)/gmu, `${NBSP}$1`);
  return t;
}

// Model answers stream word by word: a paragraph is typeset once it is complete (the next one has started, or the
// answer is done), so the words never jump while they arrive. Returns the text to show.
export function typesetStreaming(text, isDone) {
  const parts = text.split('\n\n');
  return parts.map((p, i) => (isDone || i < parts.length - 1 ? typeset(p) : p)).join('\n\n');
}

// Split typeset text into words for the streaming spans, keeping non-breaking spaces inside a word.
export const words = (t) => t.match(/[^ \n]+[ \n]*/g) ?? [];

// Typeset every string in sample data (sources, files, projects), leaving ids, links, codes and keys as they are.
const KEEP = new Set(['id', 'citation', 'kind', 'icon', 'url', 'href', 'doi', 'site', 'flag', 'code', 'language', 'email', 'photo']);
export function typesetDeep(v, key) {
  if (typeof v === 'string') return KEEP.has(key) ? v : typeset(v);
  if (Array.isArray(v)) return v.map((x) => typesetDeep(x, key));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typesetDeep(x, k)]));
  return v;
}
