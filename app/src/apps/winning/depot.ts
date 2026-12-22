// Données de Winning : des fiches « winning: » et deux points du rapport, EVANG et ÂMES (spec §29).
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { aujourdhui } from '../../data/temps.svelte.ts';
import { PREFIXES, ecrireFiche, enregistrerTemps, fiches, lireFiche, supprimerFiche } from '../commun/donnees.ts';
import type { Avec, Etape, Personne, Projet, Semence, Suite } from './logique.ts';

const P = PREFIXES.winning;
const liste = <T>(type: string): Avec<T>[] => fiches<T>(`${P}${type}:`).map((f) => ({ id: f.etiquette.slice(P.length + type.length + 1), v: f.valeur }));
const ecrire = <T>(type: string, id: string, v: T) => ecrireFiche(`${P}${type}:${id}`, v);
const oter = (type: string, id: string) => supprimerFiche(`${P}${type}:${id}`);

export const personnes = () => liste<Personne>('personne');
export const personne = (id: string) => lireFiche<Personne>(`${P}personne:${id}`);
export const semences = () => liste<Semence>('semence');
export const projets = () => liste<Projet>('projet');

export function garderPersonne(id: string | null, v: Personne): string {
  const cle = id ?? nouvelId();
  ecrire('personne', cle, { prenom: v.prenom.trim(), suite: v.suite, faites: v.faites });
  return cle;
}
export const retirerPersonne = (id: string) => oter('personne', id);

/** La prochaine étape est faite : elle rejoint le chemin, avec la date du jour. */
export function marquerFaite(id: string): void {
  const p = personne(id);
  if (p?.suite) garderPersonne(id, { ...p, suite: null, faites: [...p.faites, { texte: p.suite.texte, jour: aujourdhui() }] });
}

/** Écrit la conversation au rapport : une personne (et le temps) au point EVANG, une âme au point ÂMES si elle a cru. */
function auRapport(s: Pick<Semence, 'jour' | 'etape' | 'minutes'>): string[] {
  const ids = [
    enregistrerTemps('EVANG', s.jour, s.minutes * 60, [{ cle: 'nombre:personnes', type: 'nombre', num: 1 }]),
    s.etape === 'cru' ? enregistrerTemps('ÂMES', s.jour, 0, [{ cle: 'nombre:ames', type: 'nombre', num: 1 }]) : null
  ];
  return ids.filter((x): x is string => !!x);
}
const effacerSaisies = (ids: string[]) => { for (const id of ids) magasin.supprimer('saisies', id); };

export function ajouterSemence(o: { etape: Etape; projet: string | null; minutes: number; don: string | null }): string {
  const id = nouvelId(), jour = aujourdhui();
  ecrire<Semence>('semence', id, { jour, ...o, saisies: auRapport({ jour, ...o }) });
  return id;
}
export function changerEtape(id: string, etape: Etape): void {
  const s = lireFiche<Semence>(`${P}semence:${id}`);
  if (!s || s.etape === etape) return;
  effacerSaisies(s.saisies);
  ecrire<Semence>('semence', id, { ...s, etape, saisies: auRapport({ ...s, etape }) });
}
export function retirerSemence(id: string): void {
  effacerSaisies(lireFiche<Semence>(`${P}semence:${id}`)?.saisies ?? []);
  oter('semence', id);
}

/** Garde une conversation notée sur le terrain ; rend la personne suivie s'il y a un prénom. */
export function noterConversation(o: { personne: string | null; prenom: string; suite: Suite | null; etape: Etape; projet: string | null; minutes: number; don: string | null }): string | null {
  ajouterSemence({ etape: o.etape, projet: o.projet, minutes: o.minutes, don: o.don });
  const deja = o.personne ? personne(o.personne) : null;
  const prenom = o.prenom.trim() || deja?.prenom || '';
  if (!prenom) return null;
  const jour = aujourdhui();
  const faites = [...(deja?.faites ?? [])];
  if (!deja) faites.push({ texte: 'Première conversation', jour });
  // Un rendez-vous arrivé à échéance est tenu : il rejoint le chemin.
  else if (deja.suite?.jour && deja.suite.jour <= jour) faites.push({ texte: deja.suite.texte, jour });
  if (o.don) faites.push({ texte: `${o.don} : donné`, jour });
  const reste = deja?.suite && !(deja.suite.jour && deja.suite.jour <= jour) ? deja.suite : null;
  return garderPersonne(deja ? o.personne : null, { prenom, suite: o.suite ?? reste, faites });
}

export function garderProjet(id: string | null, v: Projet): void { ecrire('projet', id ?? nouvelId(), { ...v, nom: v.nom.trim() }); }
export const retirerProjet = (id: string) => oter('projet', id);

export interface Offre { titre: string; detail: string; lien: string }
/** Trois emplacements prêts ; seul l'Évangile de Jean a un lien d'origine. */
export const OFFRES_DE_BASE: (Offre & { id: string; recu: string })[] = [
  { id: 'jean', titre: 'Évangile de Jean', detail: 'À lire sur son téléphone', lien: 'https://www.biblegateway.com/passage/?search=Jean+1&version=LSG', recu: 'Évangile de Jean' },
  { id: 'video', titre: 'Une vidéo', detail: 'Courte, sur le salut', lien: '', recu: 'Vidéo' },
  { id: 'eglise', titre: 'Une église près d’ici', detail: 'Adresse et heures', lien: '', recu: 'Adresse d’église' }
];
export function offres(): (Offre & { id: string; recu: string; deBase: boolean })[] {
  const mes = liste<Offre>('offre');
  return [
    ...OFFRES_DE_BASE.map((b) => ({ ...b, ...mes.find((m) => m.id === b.id)?.v, deBase: true })),
    ...mes.filter((m) => !OFFRES_DE_BASE.some((b) => b.id === m.id)).map((m) => ({ id: m.id, ...m.v, recu: m.v.titre, deBase: false }))
  ];
}
export function garderOffre(id: string | null, v: Offre): string { const cle = id ?? nouvelId(); ecrire('offre', cle, v); return cle; }
/** Un lien ajouté disparaît ; un emplacement d'origine revient à son contenu de départ. */
export const retirerOffre = (id: string) => oter('offre', id);

export const objectifJour = () => lireFiche<{ objectifJour: number }>(`${P}reglages`)?.objectifJour ?? 1;
export const reglerObjectif = (n: number) => ecrireFiche(`${P}reglages`, { objectifJour: Math.min(50, Math.max(1, Math.round(n) || 1)) });
