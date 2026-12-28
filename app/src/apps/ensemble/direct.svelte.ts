// La prière en cours, gardée sur l'appareil (elle survit au rechargement), et la feuille qui la prépare.
import { nouvelId } from '@core/ids.ts';
import { routeur } from '../../routeur.svelte.ts';
import { aujourdhui, maintenantLocal } from '../../data/temps.svelte.ts';
import { toasts } from '../../ui/toast.svelte.ts';
import { terminer } from './magasin.svelte.ts';
import * as t from './tours.ts';

const CLE = 'luther-life:ensemble:direct';

function lire(): t.Direct | null {
  try {
    const d = JSON.parse(localStorage.getItem(CLE) ?? 'null') as t.Direct | null;
    return d && Array.isArray(d.tours) && d.tours.length ? d : null;
  } catch { return null; }
}

class Ui {
  direct = $state<t.Direct | null>(lire());
  /** La feuille de préparation : les présents proposés, ou null (fermée). */
  preparer = $state<{ avec: string[]; projet?: string } | null>(null);
}
export const ui = new Ui();

export function garder(d: t.Direct | null): void {
  ui.direct = d;
  try { if (d) localStorage.setItem(CLE, JSON.stringify(d)); else localStorage.removeItem(CLE); } catch { /* stockage indisponible */ }
}

export function commencer(o: { avec: string[]; noms: string[]; tourMin: number; elements: t.Element[] }): void {
  garder(t.creer({ ...o, id: nouvelId(), jour: aujourdhui(), debut: Math.floor(maintenantLocal().minutes) }, Date.now()));
  ui.preparer = null;
  routeur.aller('/ensemble/direct');
}

export const pauser = (): void => { if (ui.direct) garder(t.pauser(ui.direct, Date.now())); };
export const reprendre = (): void => { if (ui.direct) garder(t.reprendre(ui.direct, Date.now())); };
export const allerAuTour = (i: number): void => { if (ui.direct) garder(t.allerAuTour(ui.direct, i, Date.now())); };
export function abandonner(): void { garder(null); routeur.aller('/ensemble', true); }

/** « Amen » : la prière se ferme, on note ce qu'on a reçu. */
export function amen(): void {
  const d = ui.direct;
  if (!d) return;
  const s = terminer(d);
  garder(null);
  if (!s) toasts.dire('Moins de 30 secondes : rien n’est noté.');
  routeur.aller(s ? `/ensemble/ecrire?seance=${s.id}` : '/ensemble/ecrire', true);
}
