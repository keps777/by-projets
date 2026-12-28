// Calculs purs des rendez-vous (spec §42) : vagues de mentorat, ordre, message d'invitation.
import { dateLongue, ecartJours, heureLisible, plusJours } from './logique.ts';
import { SORTES, type Avec, type RendezVous } from './modele.ts';

export const nomSorte = (r: Pick<RendezVous, 'sorte'>) => SORTES.find((s) => s.cle === r.sorte)!.nom;
export const titreDe = (r: RendezVous) => r.titre.trim() || nomSorte(r);

/** Trois mois plus tard, à la veille du même quantième (borné à la fin du mois). */
export function finVague(debut: string): string {
  const [a, m, j] = debut.split('-').map(Number);
  const dernier = new Date(Date.UTC(a, m + 3, 0)).getUTCDate();
  const meme = new Date(Date.UTC(a, m + 2, Math.min(j, dernier))).toISOString().slice(0, 10);
  return j > dernier ? meme : plusJours(meme, -1);
}
export const semainesVague = (debut: string) => Math.ceil((ecartJours(debut, finVague(debut)) + 1) / 7);
export const semaineVague = (debut: string, auj: string) => Math.floor(ecartJours(debut, auj) / 7) + 1;
export const vagueEnCours = (r: RendezVous, auj: string) => r.sorte === 'vague' && r.jour <= auj && auj <= finVague(r.jour);
/** Une vague court pendant la semaine qui commence ce lundi. */
export const vagueDans = (l: RendezVous[], lun: string) => l.some((r) => r.sorte === 'vague' && r.jour <= plusJours(lun, 6) && finVague(r.jour) >= lun);

const passe = (r: RendezVous, auj: string) => (r.sorte === 'vague' ? finVague(r.jour) < auj : r.tenu || r.jour < auj);
/** À venir (ou en cours), le plus proche d'abord ; passés, le plus récent d'abord. */
export function trier<T extends Avec<RendezVous>>(l: T[], auj: string): { avenir: T[]; passes: T[] } {
  const cle = (r: RendezVous) => r.jour + (r.heure ?? '');
  const ordre = [...l].sort((a, b) => cle(a.v).localeCompare(cle(b.v)));
  return { avenir: ordre.filter((x) => !passe(x.v, auj)), passes: ordre.filter((x) => passe(x.v, auj)).reverse() };
}
/** Le jour et l'état d'une ligne : « Semaine 3 sur 13 », « Samedi 9 janvier · 19 h », « À confirmer ». */
export function resume(r: RendezVous, auj: string): string {
  if (r.sorte === 'vague') {
    const etat = vagueEnCours(r, auj) ? `Semaine ${semaineVague(r.jour, auj)} sur ${semainesVague(r.jour)}` : r.jour > auj ? `Commence le ${dateLongue(r.jour).toLowerCase()}` : 'Terminée';
    return `${etat} · ${r.inscrits} / ${r.places} places`;
  }
  const quand = [dateLongue(r.jour), r.heure ? heureLisible(r.heure) : ''].filter(Boolean).join(' · ');
  if (r.tenu) return r.presents === null ? `${quand} · a eu lieu` : `${quand} · ${r.presents} ${r.presents > 1 ? 'présents' : 'présent'}`;
  return r.jour < auj ? `${quand} · à confirmer` : quand;
}
/** Le texte à copier ou à partager ; rien n'est envoyé par l'application. */
export function invitation(r: RendezVous): string {
  const quand = dateLongue(r.jour).toLowerCase() + (r.heure ? ` à ${heureLisible(r.heure)}` : '');
  const quoi = r.sorte === 'tournoi' ? `au tournoi IA de la semaine, en direct, ${quand}`
    : r.sorte === 'atelier' ? `à un atelier gratuit ${r.titre.trim() ? `« ${r.titre.trim()} »` : 'sur l’IA pour étudiants'}, ${quand}`
    : `au mentorat Luther AI : trois mois, une rencontre par semaine, à partir du ${dateLongue(r.jour).toLowerCase()}`;
  const lieu = r.lieu.trim() ? `\n${r.lieu.trim()}` : '';
  return `Salut ! Je t’invite ${quoi}.${lieu}\nÉtudie mieux, crée plus, fais-toi embaucher. Tu viens ?`;
}
