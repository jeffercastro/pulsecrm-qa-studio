/**
 * Heuristic DOM Candidate Scoring (Levenshtein + Multi-Attribute Matching)
 * =========================================================================
 * Pure scoring primitives used by the Self-Healing Locator Engine to rank
 * live DOM candidates when a primary selector breaks after a UI refactor.
 */

export interface ElementFingerprint {
  /** Human-readable name for reports */
  label: string;
  /** Expected HTML tag (e.g. 'input', 'button', 'select', 'a') */
  tag?: string;
  /** Expected input type (e.g. 'email', 'password', 'search', 'submit', 'number') */
  type?: string;
  /** Expected visible text (for buttons/links) */
  text?: string;
  /** Expected placeholder text */
  placeholder?: string;
  /** Expected aria-label */
  ariaLabel?: string;
  /** Expected name attribute */
  name?: string;
  /** Hint from old id/data-testid (e.g. 'login-email', 'btn-new-client') */
  idHint?: string;
}

export interface DomCandidate {
  tag: string;
  type: string;
  id: string;
  name: string;
  dataTestId: string;
  placeholder: string;
  ariaLabel: string;
  text: string;
  role: string;
  cssPath: string;
}

export interface ScoredCandidate {
  candidate: DomCandidate;
  score: number; // 0..100
  suggestedSelector: string;
  matchedSignals: string[];
}

/**
 * Compute Levenshtein edit distance between two strings.
 */
export function levenshteinDistance(a: string, b: string): number {
  const s = a.toLowerCase().trim();
  const t = b.toLowerCase().trim();
  if (s === t) return 0;
  if (s.length === 0) return t.length;
  if (t.length === 0) return s.length;

  const prev = new Array<number>(t.length + 1);
  const curr = new Array<number>(t.length + 1);
  for (let j = 0; j <= t.length; j++) prev[j] = j;

  for (let i = 1; i <= s.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= t.length; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= t.length; j++) prev[j] = curr[j];
  }
  return prev[t.length];
}

/**
 * Normalized string similarity in [0, 1].
 */
export function stringSimilarity(a: string, b: string): number {
  const s = a.toLowerCase().trim();
  const t = b.toLowerCase().trim();
  if (!s || !t) return 0;
  if (s === t) return 1;
  if (s.includes(t) || t.includes(s)) {
    const ratio = Math.min(s.length, t.length) / Math.max(s.length, t.length);
    return Math.max(0.75, ratio);
  }
  const dist = levenshteinDistance(s, t);
  return Math.max(0, 1 - dist / Math.max(s.length, t.length));
}

/**
 * Synthesize the cleanest resilient Playwright selector for a healed DOM candidate.
 */
export function buildResilientSelector(c: DomCandidate): string {
  if (c.dataTestId) return `[data-testid="${c.dataTestId}"]`;
  if (c.id) return `#${c.id}`;
  if (c.ariaLabel) return `${c.tag}[aria-label="${c.ariaLabel}"]`;
  if (c.name) return `${c.tag}[name="${c.name}"]`;
  if (c.placeholder) return `${c.tag}[placeholder="${c.placeholder}"]`;
  return c.cssPath;
}

/**
 * Score a single DOM candidate against an expected semantic fingerprint (0..100).
 */
export function scoreCandidate(fingerprint: ElementFingerprint, c: DomCandidate): ScoredCandidate {
  let earned = 0;
  let maxPossible = 0;
  const matchedSignals: string[] = [];

  // Hard tag compatibility check (if tag specified and completely incompatible, heavily penalize)
  if (fingerprint.tag) {
    maxPossible += 20;
    const expectedTag = fingerprint.tag.toLowerCase();
    const actualTag = c.tag.toLowerCase();
    if (expectedTag === actualTag || (expectedTag === 'button' && c.role === 'button')) {
      earned += 20;
      matchedSignals.push(`tag=${actualTag}`);
    } else {
      return {
        candidate: c,
        score: 0,
        suggestedSelector: buildResilientSelector(c),
        matchedSignals: [],
      };
    }
  }

  if (fingerprint.type) {
    maxPossible += 15;
    if (c.type.toLowerCase() === fingerprint.type.toLowerCase()) {
      earned += 15;
      matchedSignals.push(`type=${c.type}`);
    }
  }

  if (fingerprint.ariaLabel) {
    maxPossible += 30;
    const sim = stringSimilarity(fingerprint.ariaLabel, c.ariaLabel);
    if (sim >= 0.5) {
      earned += 30 * sim;
      matchedSignals.push(`aria-label(${Math.round(sim * 100)}%)`);
    }
  }

  if (fingerprint.name) {
    maxPossible += 25;
    const sim = stringSimilarity(fingerprint.name, c.name);
    if (sim >= 0.6) {
      earned += 25 * sim;
      matchedSignals.push(`name(${Math.round(sim * 100)}%)`);
    }
  }

  if (fingerprint.placeholder) {
    maxPossible += 25;
    const sim = stringSimilarity(fingerprint.placeholder, c.placeholder);
    if (sim >= 0.5) {
      earned += 25 * sim;
      matchedSignals.push(`placeholder(${Math.round(sim * 100)}%)`);
    }
  }

  if (fingerprint.text) {
    maxPossible += 30;
    const sim = stringSimilarity(fingerprint.text, c.text);
    if (sim >= 0.5) {
      earned += 30 * sim;
      matchedSignals.push(`text(${Math.round(sim * 100)}%)`);
    }
  }

  if (fingerprint.idHint) {
    maxPossible += 15;
    const bestIdSim = Math.max(
      stringSimilarity(fingerprint.idHint, c.id),
      stringSimilarity(fingerprint.idHint, c.dataTestId)
    );
    if (bestIdSim >= 0.35) {
      earned += 15 * bestIdSim;
      matchedSignals.push(`id/testid(${Math.round(bestIdSim * 100)}%)`);
    }
  }

  const normalized = maxPossible > 0 ? Math.round((earned / maxPossible) * 100) : 0;
  return {
    candidate: c,
    score: normalized,
    suggestedSelector: buildResilientSelector(c),
    matchedSignals,
  };
}

/**
 * Rank all DOM candidates and return the best match above `minConfidence`.
 */
export function findBestCandidate(
  fingerprint: ElementFingerprint,
  candidates: DomCandidate[],
  minConfidence = 55
): ScoredCandidate | null {
  let best: ScoredCandidate | null = null;
  for (const c of candidates) {
    const scored = scoreCandidate(fingerprint, c);
    if (scored.score >= minConfidence && (!best || scored.score > best.score)) {
      best = scored;
    }
  }
  return best;
}
