// « Annuler » : la dernière action défaisable, gardée quelques secondes (spec §26).
interface Offre { texte: string; defaire: () => void }

class Annulation {
  offre = $state<Offre | null>(null);
  #t: ReturnType<typeof setTimeout> | null = null;

  proposer(texte: string, defaire: () => void, ms = 8000): void {
    this.oublier();
    this.offre = { texte, defaire };
    this.#t = setTimeout(() => this.oublier(), ms);
  }

  faire(): void {
    const o = this.offre;
    this.oublier();
    o?.defaire();
  }

  oublier(): void {
    if (this.#t) clearTimeout(this.#t);
    this.#t = null;
    this.offre = null;
  }
}
export const annulation = new Annulation();
