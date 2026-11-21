/**
 * Lexical retrieval (Okapi BM25). Runs identically on the server and in the
 * browser, so the assistant still answers from the site when the model is unavailable.
 */

export type Passage = {
  id: string;
  title: string;
  url: string;
  text: string;
  /** Always included as context (identity summary, contact). */
  pinned?: boolean;
};

const STOPWORDS = new Set(
  'a an and are as at be but by can did do does for from has have he her his how i in is it its me my of on or our she so that the their them they this to was we were what when where which who why will with you your about tell any some more most there also into than then just like been being would could should'.split(
    ' ',
  ),
);

const SYNONYMS: Record<string, string[]> = {
  background: ['experience', 'education', 'career', 'role'],
  career: ['experience', 'role'],
  job: ['role', 'experience'],
  work: ['role', 'experience', 'project'],
  technologies: ['stack', 'skill', 'python', 'sql'],
  technology: ['stack', 'skill'],
  tools: ['stack', 'skill'],
  skills: ['skill', 'capability'],
  contact: ['email', 'linkedin', 'form', 'reach'],
  reach: ['contact', 'email'],
  building: ['build', 'now', 'currently', 'project'],
  currently: ['now'],
  travel: ['destination', 'trip', 'journey'],
  travelling: ['travel', 'destination'],
  traveling: ['travel', 'destination'],
  favorite: ['favourite', 'favorite'],
  hobbies: ['music', 'hiking', 'cooking', 'sports', 'travel'],
  studied: ['education', 'degree'],
  study: ['education', 'degree'],
  degree: ['education', 'master', 'bachelor'],
  ai: ['artificial', 'intelligence', 'generative', 'llm', 'machine'],
  ml: ['machine', 'learning'],
  hiking: ['hike', 'trail'],
  hikes: ['hike', 'trail'],
  trail: ['hike'],
  cook: ['recipe'],
  cooking: ['recipe'],
  music: ['song', 'record', 'recording'],
  sports: ['sport', 'prediction'],
};

/** A deliberately small stemmer: enough for "hiking" to meet "hike" and "projects" to meet "project". */
function stem(token: string): string {
  let t = token;
  if (t.length > 5 && t.endsWith('ing')) t = t.slice(0, -3);
  else if (t.length > 4 && t.endsWith('ies')) t = `${t.slice(0, -3)}y`;
  else if (t.length > 4 && t.endsWith('ed')) t = t.slice(0, -2);
  else if (t.length > 3 && t.endsWith('s') && !t.endsWith('ss')) t = t.slice(0, -1);
  if (t.length > 3 && t.endsWith('e')) t = t.slice(0, -1);
  return t;
}

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/'s\b/g, '')
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t))
    .map(stem);
}

export function expandQuery(query: string): string[] {
  const base = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  const extra = base.flatMap((t) => SYNONYMS[t] ?? []);
  return tokenize([...base, ...extra].join(' '));
}

export type Index = {
  passages: Passage[];
  terms: Map<string, number>[];
  lengths: number[];
  avgLength: number;
  docFreq: Map<string, number>;
};

export function buildIndex(passages: Passage[]): Index {
  const terms: Map<string, number>[] = [];
  const lengths: number[] = [];
  const docFreq = new Map<string, number>();
  for (const p of passages) {
    // Titles count twice: a passage titled "RespondQik" is about RespondQik.
    const tokens = [...tokenize(p.title), ...tokenize(p.title), ...tokenize(p.text)];
    const tf = new Map<string, number>();
    for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
    for (const t of tf.keys()) docFreq.set(t, (docFreq.get(t) ?? 0) + 1);
    terms.push(tf);
    lengths.push(tokens.length);
  }
  const avgLength = lengths.reduce((a, b) => a + b, 0) / Math.max(1, lengths.length);
  return { passages, terms, lengths, avgLength, docFreq };
}

export function bm25(tf: number, df: number, length: number, avgLength: number, n: number, k1 = 1.4, b = 0.75): number {
  const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
  return idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * length) / (avgLength || 1))));
}

export type Hit = { passage: Passage; score: number };

export function search(index: Index, query: string, limit = 8): Hit[] {
  const queryTerms = [...new Set(expandQuery(query))];
  const n = index.passages.length;
  const hits: Hit[] = [];
  index.passages.forEach((passage, i) => {
    let score = 0;
    for (const term of queryTerms) {
      const tf = index.terms[i].get(term);
      if (!tf) continue;
      score += bm25(tf, index.docFreq.get(term) ?? 0, index.lengths[i], index.avgLength, n);
    }
    if (score > 0) hits.push({ passage, score });
  });
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}

/** Pinned passages first, then the best matches, without duplicates. */
export function retrieve(index: Index, query: string, limit = 8): Passage[] {
  const pinned = index.passages.filter((p) => p.pinned);
  const hits = search(index, query, limit + pinned.length).map((h) => h.passage);
  const seen = new Set<string>();
  const out: Passage[] = [];
  for (const p of [...pinned, ...hits]) {
    if (seen.has(p.id)) continue;
    seen.add(p.id);
    out.push(p);
    if (out.length >= limit + pinned.length) break;
  }
  return out;
}
