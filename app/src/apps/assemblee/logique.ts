// Fonctions pures d'« Assemblée de maison » (spec §43) : la prochaine rencontre, les absents, le parcours.
import { ajouterJours, ecartJours } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import { completerRencontre, estMembre, type Genre, type Moment, type Multiplication, type Personne, type Reglage, type Rencontre } from './modele.ts';

const PROGRAMME: [Genre, string][] = [['accueil', 'Accueil'], ['louange', 'Louange'], ['parole', 'La Parole'], ['partage', 'Partage'], ['priere', 'Prière'], ['repas', 'Repas']];
export const programmeDeDepart = (): Moment[] => PROGRAMME.map(([genre, titre]) => ({ id: genre, genre, titre, qui: '', passage: '' }));

export const parDate = (a: Rencontre, b: Rencontre): number => a.jour.localeCompare(b.jour) || a.heure.localeCompare(b.heure);
/** Les rencontres tenues, de la plus ancienne à la plus récente. */
export const tenues = (l: Rencontre[]): Rencontre[] => l.filter((r) => r.tenue).sort(parDate);

/** Le programme de la suivante : celui de la dernière (ordre, titres, qui), sans les passages. */
export function programmeSuivant(rencontres: Rencontre[]): Moment[] {
  const derniere = rencontres.filter((r) => !r.sautee && r.programme.length).sort(parDate).at(-1);
  return derniere ? derniere.programme.map((m) => ({ ...m, passage: '' })) : programmeDeDepart();
}

/** Première date de la série à partir de `depuis` qui n'a encore ni rencontre ni « pas cette fois ». */
export function prochaineDate(reglage: Pick<Reglage, 'debut' | 'semaines'>, rencontres: Rencontre[], depuis: Jour): Jour {
  const pas = reglage.semaines * 7;
  const prises = new Set(rencontres.filter((r) => r.tenue || r.sautee).map((r) => r.prevu));
  const ecart = ecartJours(reglage.debut, depuis);
  let d = ajouterJours(reglage.debut, ecart > 0 ? Math.ceil(ecart / pas) * pas : 0);
  while (prises.has(d)) d = ajouterJours(d, pas);
  return d;
}

/** Combien de jours une date passée sans être notée reste proposée. */
export const GRACE = 2;

/** La prochaine rencontre : celle qu'on a commencé à préparer, sinon la suivante de la série (pas encore gardée : id vide). */
export function prochaine(reglage: Reglage | null, rencontres: Rencontre[], auj: Jour): Rencontre | null {
  const prete = rencontres.filter((r) => !r.tenue && !r.sautee).sort(parDate)[0];
  if (prete) return prete;
  if (!reglage) return null;
  const jour = prochaineDate(reglage, rencontres, ajouterJours(auj, -GRACE));
  return completerRencontre({ id: '', jour, heure: reglage.heure, lieu: reglage.lieu, programme: programmeSuivant(rencontres) });
}

export const estVenu = (p: Personne, rencontres: Rencontre[]): boolean => rencontres.some((r) => r.tenue && r.presents.includes(p.id));

/** Combien de rencontres de suite la personne a manquées (depuis qu'on la connaît ou depuis sa dernière venue). */
export function manquees(p: Personne, rencontres: Rencontre[]): number {
  let n = 0;
  for (const r of tenues(rencontres).reverse()) {
    if (r.presents.includes(p.id) || r.jour < p.depuis) break;
    n++;
  }
  return n;
}

/** À rappeler : on l'attendait à la dernière rencontre, elle n'y était pas, et je n'ai pas encore pris de nouvelles depuis. */
export function aRappeler(personnes: Personne[], rencontres: Rencontre[]): { personne: Personne; fois: number }[] {
  const derniere = tenues(rencontres).at(-1);
  if (!derniere) return [];
  return personnes
    .filter((p) => !derniere.presents.includes(p.id) && (!p.rappele || p.rappele < derniere.jour))
    .filter((p) => derniere.attendus.includes(p.id) || estVenu(p, rencontres))
    .map((personne) => ({ personne, fois: Math.max(1, manquees(personne, rencontres)) }))
    .sort((a, b) => b.fois - a.fois || a.personne.prenom.localeCompare(b.personne.prenom, 'fr'));
}

export const membres = (l: Personne[]): Personne[] => l.filter((p) => estMembre(p.etape));
export const invites = (l: Personne[]): Personne[] => l.filter((p) => !estMembre(p.etape));

export interface Bilan { tenues: number; moyenne: number; nouveaux: number; decisions: number; baptemes: number }
export function bilan(rencontres: Rencontre[]): Bilan {
  const t = tenues(rencontres);
  const somme = (f: (r: Rencontre) => number) => t.reduce((s, r) => s + f(r), 0);
  return {
    tenues: t.length,
    moyenne: t.length ? Math.round((somme((r) => r.presents.length) / t.length) * 10) / 10 : 0,
    nouveaux: somme((r) => r.nouveaux.length),
    decisions: somme((r) => r.decisions),
    baptemes: somme((r) => r.baptemes)
  };
}

/** Les trois choses à réunir pour une deuxième assemblée. */
export const jalons = (m: Multiplication, personnes: Personne[]): boolean[] => [personnes.some((p) => p.id === m.animateur), !!m.lieu.trim(), !!m.date];

/** Marquer (ou retirer) une présence. Une personne invitée qui vient pour la première fois devient « nouveau » ; on rend l'inverse. */
export function basculerPresence(r: Rencontre, p: Personne, autres: Rencontre[]): { rencontre: Rencontre; personne: Personne } {
  if (r.presents.includes(p.id)) {
    const etaitNouveau = r.nouveaux.includes(p.id);
    const ailleurs = autres.some((x) => x.id !== r.id && x.presents.includes(p.id));
    return {
      rencontre: { ...r, presents: r.presents.filter((x) => x !== p.id), nouveaux: r.nouveaux.filter((x) => x !== p.id) },
      personne: etaitNouveau && !ailleurs && p.etape === 'nouveau' ? { ...p, etape: 'invite' } : p
    };
  }
  const premiere = p.etape === 'invite' && !autres.some((x) => x.id !== r.id && x.presents.includes(p.id));
  return {
    rencontre: { ...r, presents: [...r.presents, p.id], nouveaux: premiere ? [...r.nouveaux, p.id] : r.nouveaux },
    personne: premiere ? { ...p, etape: 'nouveau' } : p
  };
}
