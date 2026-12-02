export function normalize(value) {
  return String(value).replace(/([a-z])([A-Z])/g, '$1 $2').toLocaleLowerCase('nb').replace(/[<>()[\]{};,"'«»?!:]/g, ' ').replace(/\s+/g, ' ').trim();
}
export const compareEntries = (a, b) => a.sortTitle.localeCompare(b.sortTitle, 'nb', { sensitivity: 'base' });

// Småord som ikke sier noe om hva brukeren leter etter. «hvordan lager jeg en lenke» blir «lenke».
const STOPWORDS = new Set(['hvordan', 'hva', 'hvor', 'hvorfor', 'når', 'jeg', 'du', 'man', 'vi', 'en', 'et', 'ei', 'å', 'og', 'eller', 'i', 'på', 'til', 'med',
  'for', 'fra', 'som', 'er', 'av', 'om', 'det', 'den', 'de', 'kan', 'skal', 'vil', 'må', 'lage', 'lager', 'få', 'gjør', 'gjøre', 'noe', 'min', 'mitt', 'mine',
  'meg', 'seg', 'bruke', 'bruker', 'ha', 'har', 'blir', 'bli', 'at', 'så', 'ut', 'inn', 'opp', 'litt', 'the', 'an', 'to', 'how', 'in', 'of', 'do', 'i']);

// Hvor mye et treff i hvert felt teller. Et ord i tittelen veier mye mer enn et ord i brødteksten.
const FIELDS = [['title', 10], ['displayCode', 8], ['aliases', 8], ['keywords', 6], ['short', 3], ['examples', 2], ['explanation', 1]];

function distanceAtMostOne(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

// Hvor godt ett søkeord passer ett ord i teksten: helt likt, bøyd form («lenker» / «lenke») eller én skrivefeil.
function wordMatch(token, word) {
  if (token === word) return 1;
  if (token.length >= 3 && word.startsWith(token)) return 0.8;
  if (word.length >= 5 && token.startsWith(word) && token.length - word.length <= 3) return 0.8;
  if (token.length >= 5 && distanceAtMostOne(token, word)) return 0.6;
  return 0;
}

function prepare(entry) {
  if (entry.__search) return entry.__search;
  const text = {
    title: entry.title, displayCode: entry.displayCode, aliases: (entry.aliases || []).join(' | '), keywords: (entry.keywords || []).join(' | '),
    short: entry.short, examples: (entry.examples || []).map(e => e.title).join(' | '), explanation: entry.explanation,
  };
  const fields = FIELDS.map(([name, weight]) => {
    const value = normalize(text[name] || '');
    return { weight, value, words: [...new Set(value.split(/[\s|]+/).filter(Boolean))] };
  });
  // Kategorien er et svakt signal: «html a» skal finne <a>, men «html» alene skal ikke liste alle HTML-tagger.
  const category = { javascript: ['javascript', 'js'], accessibility: ['uu', 'a11y'] }[entry.category] || [entry.category];
  fields.push({ weight: 2, value: category.join(' '), words: category });
  const exact = [entry.title, entry.displayCode, ...(entry.aliases || [])].map(normalize);
  const keywords = (entry.keywords || []).map(normalize);
  const phrases = [entry.title, ...(entry.aliases || []), ...(entry.keywords || [])].map(normalize);
  return Object.defineProperty(entry, '__search', { value: { fields, exact, keywords, phrases }, enumerable: false }).__search;
}

function tokenScore(token, fields) {
  const scores = fields.map(field => {
    let match = 0;
    for (const word of field.words) { match = Math.max(match, wordMatch(token, word)); if (match === 1) break; }
    // Kode som «.h2» eller «queryselector» kan stå inni et lengre uttrykk.
    if (match < 0.7 && (/[^a-zæøå0-9]/.test(token) || token.length >= 6) && field.value.includes(token)) match = 0.7;
    return { value: match * field.weight, strong: field.weight >= 3 && field.weight < 10 };
  }).sort((a, b) => b.value - a.value);
  // Det beste feltet teller fullt. Treff i flere sentrale felt gir litt ekstra: da handler oppføringen om ordet.
  return scores[0].value + 0.3 * scores.slice(1).filter(s => s.strong).reduce((sum, s) => sum + s.value, 0);
}

// base avgjør om oppføringen er relevant nok til å vises; bonus påvirker bare rekkefølgen.
export function scoreEntry(entry, normalized, tokens) {
  const { fields, exact, keywords, phrases } = prepare(entry);
  let base = 0, matched = 0;
  for (const token of tokens) {
    const value = tokenScore(token, fields);
    if (value > 0) matched++;
    base += value;
  }
  if (!matched) return { base: 0, bonus: 0 };
  // Treff på bare noen av ordene teller mindre, slik at de mest presise svarene havner øverst.
  base *= (matched / tokens.length) ** 2;
  let bonus = 0;
  if (exact.includes(normalized)) bonus = 100 + (entry.overviewFor ? 20 : 0);
  else if (keywords.includes(normalized) || keywords.includes(tokens.join(" "))) bonus = 60;
  else if (normalized.includes(' ') && phrases.some(phrase => ` ${phrase} `.includes(` ${normalized} `))) bonus = 30;
  return { base, bonus };
}

export function searchEntries(entries, query = '', category = 'all', letter = '') {
  const normalized = normalize(query);
  const words = normalized.split(' ').filter(Boolean);
  const meaningful = words.filter(word => !STOPWORDS.has(word));
  const tokens = meaningful.length ? meaningful : words;
  const pool = entries.filter(e => category === 'all' || e.category === category)
    .filter(e => !letter || e.sortTitle.toLocaleUpperCase('nb').startsWith(letter));
  if (!tokens.length) return pool.sort(compareEntries);
  const scored = pool.map(entry => ({ entry, ...scoreEntry(entry, normalized, tokens) })).filter(r => r.base > 0);
  const top = Math.max(0, ...scored.map(r => r.base));
  // Svake treff (for eksempel et ord som bare står i brødteksten) vises ikke når det finnes gode treff.
  return scored.filter(r => r.base >= top * 0.4)
    .sort((a, b) => (b.base + b.bonus) - (a.base + a.bonus) || compareEntries(a.entry, b.entry)).map(r => r.entry);
}
