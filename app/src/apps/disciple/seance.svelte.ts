// Le chrono de la rencontre en cours : sur l'appareil, il survit au rechargement (spec §32).
import type { Jour } from '@core/types.ts';

export interface Seance { rencontre: string; debut: number; moment: number; debutMoment: number; jour: Jour }
const CLE = 'luther-life:disciple-seance';

function lire(): Seance | null {
  try {
    const s = JSON.parse(localStorage.getItem(CLE) ?? 'null') as Seance | null;
    return s && typeof s.debut === 'number' && typeof s.rencontre === 'string' ? s : null;
  } catch { return null; }
}

class EtatSeance {
  courante = $state<Seance | null>(lire());
  #ecrire(): void {
    try {
      if (this.courante) localStorage.setItem(CLE, JSON.stringify(this.courante));
      else localStorage.removeItem(CLE);
    } catch { /* stockage indisponible */ }
  }
  ouvrir(rencontre: string, jour: Jour, maintenant = Date.now()): void {
    if (this.courante?.rencontre === rencontre) return;
    this.courante = { rencontre, debut: maintenant, moment: 0, debutMoment: maintenant, jour };
    this.#ecrire();
  }
  aller(moment: number, maintenant = Date.now()): void {
    if (!this.courante) return;
    this.courante = { ...this.courante, moment, debutMoment: maintenant };
    this.#ecrire();
  }
  fermer(): void { this.courante = null; this.#ecrire(); }
}
export const seance = new EtatSeance();
