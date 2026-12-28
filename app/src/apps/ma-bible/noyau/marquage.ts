// Surlignages d'un chapitre (numérotation Darby) : versets entiers au format de §19, mots et notes à côté (spec §38). Pur.

/** Des mots surlignés : verset Darby `v`, texte de la version `vs` au chapitre `c`, verset `w`, caractères `d` à `f`. */
export interface Mot { i: string; v: number; vs: string; c: number; w: number; d: number; f: number; t: string; k: string; j: string }
export interface Etat { versets: Record<number, string>; mots: Mot[]; notes: Record<number, string>; dates: Record<number, string> }

export const vide = (): Etat => ({ versets: {}, mots: [], notes: {}, dates: {} });

const objet = (x: unknown): Record<string, unknown> => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : {});
const chaines = (x: unknown): Record<number, string> => Object.fromEntries(Object.entries(objet(x)).filter(([k, v]) => /^\d+$/.test(k) && typeof v === 'string' && v)) as Record<number, string>;
const estMot = (m: unknown): m is Mot => { const x = objet(m); return typeof x.i === 'string' && typeof x.v === 'number' && typeof x.d === 'number' && typeof x.f === 'number' && typeof x.k === 'string'; };

export function lire(texte: string | undefined | null): Etat {
  if (!texte) return vide();
  try {
    const j = objet(JSON.parse(texte));
    const x = objet(j.x);
    return { versets: chaines(j), mots: Array.isArray(x.m) ? x.m.filter(estMot) : [], notes: chaines(x.n), dates: chaines(x.j) };
  } catch { return vide(); }
}

/** Le texte de la note ; null s'il n'y a plus rien à garder. */
export function ecrire(e: Etat): string | null {
  const x = { ...(e.mots.length ? { m: e.mots } : {}), ...(Object.keys(e.notes).length ? { n: e.notes } : {}), ...(Object.keys(e.dates).length ? { j: e.dates } : {}) };
  const tout = { ...e.versets, ...(Object.keys(x).length ? { x } : {}) };
  return Object.keys(tout).length ? JSON.stringify(tout) : null;
}

/** Deux notes pour un même chapitre (créées sur deux appareils) : on garde tout, la seconde l'emporte. */
export function fusionner(etats: Etat[]): Etat {
  return etats.reduce((a, b) => ({
    versets: { ...a.versets, ...b.versets }, notes: { ...a.notes, ...b.notes }, dates: { ...a.dates, ...b.dates },
    mots: [...a.mots.filter((m) => !b.mots.some((x) => x.i === m.i)), ...b.mots]
  }), vide());
}

/** Surligne des versets entiers ; `null` efface la couleur et les mots surlignés (les notes restent). */
export function colorer(e: Etat, versets: number[], k: string | null, jour: string): Etat {
  const s: Etat = { versets: { ...e.versets }, mots: e.mots, notes: { ...e.notes }, dates: { ...e.dates } };
  for (const v of versets) {
    if (k) { s.versets[v] = k; s.dates[v] = jour; } else { delete s.versets[v]; delete s.dates[v]; }
  }
  if (!k) s.mots = e.mots.filter((m) => !versets.includes(m.v));
  return s;
}

/** Note d'un verset ; un texte vide la retire. */
export function noter(e: Etat, v: number, texte: string, jour: string): Etat {
  const notes = { ...e.notes }, dates = { ...e.dates };
  if (texte.trim()) { notes[v] = texte.trim(); dates[v] ??= jour; }
  else { delete notes[v]; if (!e.versets[v]) delete dates[v]; }
  return { ...e, notes, dates };
}

/** Surligne (ou efface) des caractères d'un verset : ce qui chevauchait est coupé, le reste demeure. */
export function colorerMots(e: Etat, p: Omit<Mot, 'i' | 't' | 'k' | 'j'> & { k: string | null }, texte: string, jour: string, id: () => string): Etat {
  const memePlace = (m: Mot) => m.vs === p.vs && m.c === p.c && m.w === p.w && m.v === p.v;
  const morceau = (m: Mot, d: number, f: number, i: string): Mot[] => {
    const [a, b] = bornes(texte, d, f) ?? [0, 0];
    return b > a ? [{ ...m, i, d: a, f: b, t: texte.slice(a, b) }] : [];
  };
  const mots = e.mots.flatMap((m) => {
    if (!memePlace(m) || m.f <= p.d || m.d >= p.f) return [m];
    return [...(m.d < p.d ? morceau(m, m.d, p.d, m.i) : []), ...(m.f > p.f ? morceau(m, p.f, m.f, id()) : [])];
  });
  if (p.k && p.f > p.d) mots.push({ ...p, k: p.k, i: id(), t: texte.slice(p.d, p.f), j: jour });
  return { ...e, mots };
}

const BORD = /[\s.,;:!?«»"“”()\[\]–—…]/;
const ESPACE = /\s/;
/** Étend une sélection aux mots entiers, sans la ponctuation des bords ; null si elle ne contient aucun mot. */
export function bornes(texte: string, d: number, f: number): [number, number] | null {
  let a = Math.max(0, Math.min(d, f)), b = Math.min(texte.length, Math.max(d, f));
  while (a < b && BORD.test(texte[a])) a++;
  while (b > a && BORD.test(texte[b - 1])) b--;
  if (a >= b) return null;
  while (a > 0 && !ESPACE.test(texte[a - 1]) && !BORD.test(texte[a - 1])) a--;
  while (b < texte.length && !ESPACE.test(texte[b]) && !BORD.test(texte[b])) b++;
  return [a, b];
}

export interface Jeton { t: string; /** Début et fin du mot sans ponctuation. */ d: number; f: number; }
/** Les mots d'un verset, pour les toucher un à un (la ponctuation seule reste collée au mot d'avant). */
export function jetons(texte: string): Jeton[] {
  const sortie: Jeton[] = [];
  for (const m of texte.matchAll(/\S+/g)) {
    const debut = m.index, fin = debut + m[0].length;
    const sel = bornes(texte.slice(debut, fin), 0, m[0].length);
    const avant = sortie[sortie.length - 1];
    if (sel) sortie.push({ t: m[0], d: debut + sel[0], f: debut + sel[1] });
    else if (avant) avant.t += ' ' + m[0];
  }
  return sortie;
}

/** Le texte découpé en morceaux de même couleur. */
export function segments(texte: string, mots: { d: number; f: number; k: string }[]): { t: string; k: string | null; d: number }[] {
  const sortie: { t: string; k: string | null; d: number }[] = [];
  let ici = 0;
  for (const m of [...mots].sort((a, b) => a.d - b.d)) {
    const d = Math.max(ici, Math.min(m.d, texte.length)), f = Math.min(m.f, texte.length);
    if (f <= d) continue;
    if (d > ici) sortie.push({ t: texte.slice(ici, d), k: null, d: ici });
    sortie.push({ t: texte.slice(d, f), k: m.k, d });
    ici = f;
  }
  if (ici < texte.length) sortie.push({ t: texte.slice(ici), k: null, d: ici });
  return sortie;
}
