// Calculs purs de « Donner à Dieu » (spec §41). Les règles de la dîme et de l'offrande sont celles de Finances.
import type { Jour } from '@core/types.ts';
import { idDon, type Tout } from '../finances/depot.ts';
import { clair } from '../finances/logique/argent.ts';
import { donnePour, enAttente, resteADonner } from '../finances/logique/donner.ts';
import { periodeDe } from '../finances/logique/paie.ts';
import { proposer } from '../finances/logique/repartition.ts';
import type { Don, TypeDon } from '../finances/logique/types.ts';
import type { Annotation, Engagement } from './modele.ts';

export const MASQUE = '•••• $';
export const montantVu = (cents: number, voir: boolean): string => (voir ? `${clair(cents)}\u00a0$` : MASQUE);

export const NOMS: Record<TypeDon, string> = { dime: 'Dîme', offrande: 'Offrande', autre: 'Autre don' };

export interface Du {
  cle: string; type: 'dime' | 'offrande'; nom: string;
  /** Jour de la paie, ou du revenu. */
  jour: Jour; paie: Jour | null; revenu?: string;
  du: number; reste: number; courante: boolean;
}

/** Ce qui est à donner : la paie en cours (même déjà donnée), puis ce qui attend encore. Du plus ancien au plus récent. */
export function dus(t: Tout, jour: Jour): Du[] {
  const l: Du[] = [];
  let courant: Jour | null = null;
  if (t.reglages) {
    courant = periodeDe(t.reglages.ref, jour).debut;
    const enregistree = t.paies.get(courant);
    const p = enregistree?.validee ? enregistree : proposer(courant, { ...t, reglages: t.reglages });
    for (const [type, nom, du] of [['dime', 'Dîme', p.dime], ['offrande', 'Offrande', p.offrande]] as const) {
      if (du > 0) l.push({ cle: `${type}-${courant}`, type, nom, jour: courant, paie: courant, du, reste: resteADonner(du, donnePour(t.dons, type, courant)), courante: true });
    }
  }
  for (const a of enAttente(t.paies, t.revenus, t.dons, courant)) {
    l.push({ ...a, nom: a.type === 'offrande' ? 'Offrande' : a.nom, courante: false });
  }
  return l.sort((a, b) => a.jour.localeCompare(b.jour) || a.type.localeCompare(b.type));
}

export const totalReste = (l: Du[]): number => l.reduce((t, d) => t + d.reste, 0);

export interface Geste { type: TypeDon; cents: number; jour: Jour; libelle: string; pourPaie: boolean }

/**
 * Les fiches de Finances à écrire pour un don. Il acquitte d'abord ce qui est dû (une fiche par paie et par genre,
 * qu'on complète : Finances la reconnaît) ; le surplus reste sur la dernière. Sinon c'est un don libre.
 */
export function affecter(dons: Don[], l: Du[], g: Geste, nouveauId: () => string): Don[] {
  const cibles = g.pourPaie ? l.filter((d) => d.type === g.type && d.reste > 0) : [];
  if (!cibles.length) return [{ id: nouveauId(), type: g.type, paie: null, jour: g.jour, cents: g.cents, libelle: g.libelle }];
  const parts: { cible: Du; cents: number }[] = [];
  let restant = g.cents;
  for (const cible of cibles) {
    if (!restant) break;
    const cents = Math.min(cible.reste, restant);
    parts.push({ cible, cents });
    restant -= cents;
  }
  parts[parts.length - 1].cents += restant;
  return parts.map(({ cible, cents }) => {
    const id = cible.revenu ? `dime-rev-${cible.revenu}` : idDon(cible.type, cible.paie!);
    const deja = dons.find((d) => d.id === id);
    return {
      id, type: cible.type, paie: cible.paie, jour: g.jour, cents: (deja?.cents ?? 0) + cents, libelle: g.libelle || deja?.libelle || '',
      ...(cible.revenu ? { revenu: cible.revenu } : {})
    };
  });
}

export interface Bilan { total: number; dime: number; offrande: number; autre: number; nombre: number; mois: number[] }

export function bilanAnnee(dons: Don[], annee: string): Bilan {
  const b: Bilan = { total: 0, dime: 0, offrande: 0, autre: 0, nombre: 0, mois: Array<number>(12).fill(0) };
  for (const d of dons) {
    if (!d.jour.startsWith(annee)) continue;
    b.total += d.cents; b[d.type] += d.cents; b.nombre++;
    b.mois[Number(d.jour.slice(5, 7)) - 1] += d.cents;
  }
  return b;
}

export const donsDe = (id: string, dons: Don[], notes: Record<string, Annotation>): Don[] => dons.filter((d) => notes[d.id]?.engagement === id);

export interface Avancement { donne: number; reste: number | null; part: number | null }

/** Ce qui est donné sur ce qui est visé. Sans montant visé : ni reste ni part. */
export function avancement(e: Engagement, dons: Don[], notes: Record<string, Annotation>): Avancement {
  const donne = donsDe(e.id, dons, notes).reduce((t, d) => t + d.cents, 0);
  return { donne, reste: e.cible ? resteADonner(e.cible, donne) : null, part: e.cible ? Math.min(1, donne / e.cible) : null };
}

/** En cours d'abord par échéance (sans échéance à la fin), puis du plus récent au plus ancien. */
export function trierEngagements(l: Engagement[]): { enCours: Engagement[]; tenus: Engagement[] } {
  const enCours = l.filter((e) => !e.tenu).sort((a, b) => (a.echeance ?? '9999').localeCompare(b.echeance ?? '9999') || b.cree.localeCompare(a.cree));
  return { enCours, tenus: l.filter((e) => e.tenu).sort((a, b) => b.tenu!.localeCompare(a.tenu!)) };
}
