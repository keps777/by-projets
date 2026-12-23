// Le premier lancement : la paie en cours est-elle entière, ou déjà entamée ?
import type { Jour } from '@core/types.ts';
import { lireMontant, libelleSur } from './argent.ts';
import { periodeDe } from './paie.ts';
import { dimeDe, type Plan } from './repartition.ts';
import type { Don, Facture, Genre, Objectif, Rythme } from './types.ts';

export interface Entree {
  /** La paie à confirmer en premier. */
  premiere: Jour;
  /** La paie entamée, si l'on s'installe entre deux paies. */
  entamee: Jour | null;
}

export function entree(ref: Jour, aujourdhui: Jour): Entree {
  const p = periodeDe(ref, aujourdhui);
  return p.debut === aujourdhui ? { premiere: aujourdhui, entamee: null } : { premiere: p.suivante, entamee: p.debut };
}

/** Les réponses, telles que saisies : gardées sur l'appareil tant que le démarrage n'est pas terminé. */
export interface Saisie {
  etape: number;
  paie: string; date: string; dime: string; offrande: string; dejaDonne: boolean;
  lisser: boolean;
  factures: { id: string; nom: string; montant: string; rythme: Rythme; debut: Jour }[];
  objectifs: { id: string; genre: Genre; nom: string; cible: string; echeance: string; deja: string }[];
  enveloppes: { id: string; nom: string; montant: string }[];
  vivre: string; reserve: string;
}

export function saisieVide(jour: Jour, ids: () => string): Saisie {
  const objectif = (genre: Genre, nom: string) => ({ id: ids(), genre, nom, cible: '', echeance: '2028-06', deja: '' });
  return {
    etape: 0, paie: '', date: jour, dime: '10', offrande: '', dejaDonne: false, lisser: true, factures: [],
    objectifs: [objectif('maison', 'Maison'), objectif('mariage', 'Mariage'), objectif('urgence', 'Fonds d’urgence')],
    enveloppes: ['Nourriture', 'Transport', 'Libre'].map((nom) => ({ id: ids(), nom, montant: '' })),
    vivre: '', reserve: ''
  };
}

/** Ce qui manque pour quitter l'étape ; '' si tout va bien. */
export function erreurEtape(s: Saisie, etape: number): string {
  const montant = (t: string) => !t.trim() || lireMontant(t) !== null;
  if (etape === 0) {
    if (!lireMontant(s.paie)) return 'Écris le montant de ta paie.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s.date)) return 'Choisis la date de ta prochaine paie.';
  }
  if (etape === 1) {
    const pct = Number(s.dime.replace(',', '.'));
    if (!(pct >= 0 && pct <= 100)) return 'La dîme est un pourcentage entre 0 et 100.';
    if (!montant(s.offrande)) return 'L’offrande n’est pas un montant.';
  }
  if (etape === 3) {
    if (s.objectifs.some((o) => !montant(o.cible) || !montant(o.deja))) return 'Vérifie les montants.';
    if (s.objectifs.some((o) => lireMontant(o.cible) && (!o.nom.trim() || !/^\d{4}-(0[1-9]|1[0-2])$/.test(o.echeance)))) return 'Chaque objectif a un nom et un mois visé.';
    if (s.objectifs.some((o) => !libelleSur(o.nom))) return 'Pas de numéro de compte ou de carte ici.';
  }
  if (etape === 4) {
    if (s.enveloppes.some((e) => !montant(e.montant)) || !montant(s.vivre) || !montant(s.reserve)) return 'Vérifie les montants.';
    if (s.enveloppes.some((e) => lireMontant(e.montant) && !e.nom.trim())) return 'Chaque enveloppe a un nom.';
    if (s.enveloppes.some((e) => !libelleSur(e.nom))) return 'Pas de numéro de compte ou de carte ici.';
  }
  return '';
}

/** Tout ce que le démarrage crée. Ce qui n'a pas de montant n'est pas créé. */
export function preparer(s: Saisie, jour: Jour): Plan & Entree & { dons: Don[] } {
  const paie = lireMontant(s.paie) ?? 0;
  const ref = s.date || jour;
  const e = entree(ref, jour);
  const vivre = s.vivre.trim() ? lireMontant(s.vivre) : null;
  const reglages = {
    ref, paie, dimePct: Number(s.dime.replace(',', '.')) || 0, offrande: lireMontant(s.offrande) ?? 0, lisser: s.lisser,
    reserve: lireMontant(s.reserve) ?? 0, depart: e.entamee ? { paie: e.entamee, jour, vivre } : null
  };
  const factures: Facture[] = s.factures.map((f) => ({ id: f.id, nom: f.nom, cents: lireMontant(f.montant) ?? 0, rythme: f.rythme, debut: f.debut })).filter((f) => f.cents > 0);
  const objectifs: Objectif[] = s.objectifs.flatMap((o, i) => {
    const cible = lireMontant(o.cible);
    return cible ? [{ id: o.id, nom: o.nom.trim(), genre: o.genre, cible, echeance: o.echeance, deja: lireMontant(o.deja) ?? 0, parPaie: null, postes: [], ordre: i }] : [];
  });
  const enveloppes = s.enveloppes.flatMap((v, i) => {
    const parPaie = lireMontant(v.montant);
    return parPaie !== null && v.nom.trim() ? [{ id: v.id, nom: v.nom.trim(), parPaie, ordre: i }] : [];
  });
  const dons: Don[] = [];
  if (e.entamee && s.dejaDonne) {
    for (const [type, cents] of [['dime', dimeDe(paie, reglages.dimePct)], ['offrande', reglages.offrande]] as const) {
      if (cents > 0) dons.push({ id: `${type}-${e.entamee}`, type, paie: e.entamee, jour, cents, libelle: '' });
    }
  }
  return { ...e, reglages, factures, objectifs, enveloppes, dons, versements: [], paies: new Map() };
}
