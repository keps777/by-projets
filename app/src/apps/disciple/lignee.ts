// Disposition de l'arbre « Ma lignée » (spec §32) : moi en haut, une rangée par génération.
import type { Disciple } from './modele.ts';

export interface Noeud { id: string | null; prenom: string; gen: number; x: number; parentX: number | null }
export interface Arbre { noeuds: Noeud[]; largeur: number; generations: number; place: number }

/** Les disciples accompagnés par `parent` (un accompagnateur disparu vaut « moi »). */
export function enfantsDe(ds: Disciple[], parent: string | null): Disciple[] {
  const ids = new Set(ds.map((d) => d.id));
  return ds.filter((d) => (d.parent && ids.has(d.parent) ? d.parent : null) === parent);
}
/** Génération d'un disciple : 1 pour les miens. */
export function generation(ds: Disciple[], id: string): number {
  const par = new Map(ds.map((d) => [d.id, d]));
  const vus = new Set<string>();
  let n = 0, c: string | null = id;
  while (c && par.has(c) && !vus.has(c)) { vus.add(c); n++; c = par.get(c)!.parent; }
  return n;
}
/** Vrai si `id` est `ancetre` ou descend de lui (pour interdire les boucles). */
export function descendDe(ds: Disciple[], id: string, ancetre: string): boolean {
  const par = new Map(ds.map((d) => [d.id, d]));
  const vus = new Set<string>();
  let c: string | null = id;
  while (c && !vus.has(c)) { if (c === ancetre) return true; vus.add(c); c = par.get(c)?.parent ?? null; }
  return false;
}

/** `marge` : colonne des libellés à gauche ; `mini` : largeur minimale d'une colonne (l'arbre défile au-delà de `utile`). */
export function arbre(ds: Disciple[], marge = 44, utile = 392, mini = 72): Arbre {
  const vus = new Set<string>();
  const feuilles = (id: string): number => {
    vus.add(id);
    return Math.max(1, enfantsDe(ds, id).filter((e) => !vus.has(e.id)).reduce((s, e) => s + feuilles(e.id), 0));
  };
  const racines = enfantsDe(ds, null);
  const largeurs = new Map(racines.map((r) => [r.id, feuilles(r.id)]));
  const total = Math.max(1, [...largeurs.values()].reduce((s, n) => s + n, 0));
  const place = Math.max(mini, (utile - marge) / total);
  const largeur = Math.max(utile, Math.round(marge + total * place));
  const milieu = marge + (largeur - marge) / 2;
  const noeuds: Noeud[] = [{ id: null, prenom: 'Moi', gen: 0, x: milieu, parentX: null }];
  const poses = new Set<string>();
  const poser = (liste: Disciple[], debut: number, gen: number, parentX: number): void => {
    let x = debut;
    for (const d of liste) {
      if (poses.has(d.id)) continue;
      poses.add(d.id);
      const enfants = enfantsDe(ds, d.id).filter((e) => !poses.has(e.id));
      const compte = (l: Disciple[], dejas: Set<string>): number => l.reduce((s, e) => {
        if (dejas.has(e.id)) return s;
        dejas.add(e.id);
        return s + Math.max(1, compte(enfantsDe(ds, e.id), dejas));
      }, 0);
      const l = Math.max(1, compte(enfants, new Set(poses))) * place;
      noeuds.push({ id: d.id, prenom: d.prenom, gen, x: x + l / 2, parentX });
      poser(enfants, x, gen + 1, x + l / 2);
      x += l;
    }
  };
  poser(racines, marge + (largeur - marge - total * place) / 2, 1, milieu);
  return { noeuds, largeur, generations: noeuds.reduce((m, n) => Math.max(m, n.gen), 0), place };
}
