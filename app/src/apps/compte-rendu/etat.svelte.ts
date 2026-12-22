// Ce que les quatre onglets partagent : les points du rapport, la signature, et le destinataire choisi.
import { magasin } from '../../data/magasin.svelte.ts';
import { profil } from '../../data/requetes.ts';
import { preparer } from '../../screens/rapports/calcul.ts';
import { donneesRapport, premierJour } from '../../screens/rapports/donnees.ts';
import { aujourdhui } from '../../data/temps.svelte.ts';
import { joursARattraper, nomDestinataire, presetActif, selectionEffective } from './logique.ts';
import { initiale } from './vue.ts';

/** Même mémoire que l'export des Rapports : le destinataire choisi ici l'est aussi là-bas. */
const CLE = 'luther-life:export-selection';

function lire(): string[] | null {
  try { const s = JSON.parse(localStorage.getItem(CLE) ?? 'null'); return Array.isArray(s) ? s : null; } catch { return null; }
}

class Etat {
  #memorise = $state<string[] | null>(null);
  donnees = $derived(donneesRapport());
  prepares = $derived(preparer(this.donnees));
  ids = $derived(this.prepares.map((p) => p.point.id));
  presets = $derived([...magasin.lignes.presets_export].sort((a, b) => a.ordre - b.ordre));
  selection = $derived(selectionEffective(this.#memorise, this.presets, this.ids));
  destinataire = $derived(nomDestinataire(this.presets, this.selection, this.ids));
  lettre = $derived(initiale(presetActif(this.presets, this.selection, this.ids)?.nom, this.selection.length));
  /** Jours dont un rapport est marqué « envoyé » (ici ou dans Rapports). */
  envoyes = $derived(new Set(magasin.lignes.rapports.filter((r) => r.envoye_a).map((r) => r.jour)));
  premier = $derived(premierJour(aujourdhui()));
  /** Jours non envoyés des 14 derniers jours. */
  retards = $derived(this.ids.length ? joursARattraper(aujourdhui(), this.premier, this.envoyes) : []);
  signature = $derived({ nom: profil()?.nom_rapport?.trim() || profil()?.prenom || '', langue: profil()?.langue_rapport ?? 'fr' });

  relire(): void { this.#memorise = lire(); }
  choisir(ids: string[]): void {
    this.#memorise = [...ids];
    try { localStorage.setItem(CLE, JSON.stringify(ids)); } catch { /* stockage indisponible */ }
  }
}

export const etat = new Etat();

export const onglets = (actif: 'jour' | 'rattraper' | 'bilan' | 'historique') => [
  { href: '/compte-rendu', label: 'Aujourd’hui', actif: actif === 'jour' },
  { href: '/compte-rendu/rattraper', label: etat.retards.length ? `Rattraper · ${etat.retards.length}` : 'Rattraper', actif: actif === 'rattraper' },
  { href: '/compte-rendu/bilan', label: 'Bilan', actif: actif === 'bilan' },
  { href: '/compte-rendu/historique', label: 'Historique', actif: actif === 'historique' }
];

export const heureDe = (iso: string) => new Date(iso).toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit' });
export const quand = (iso: string) => new Date(iso).toLocaleString('fr-CA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
