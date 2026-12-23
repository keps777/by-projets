// Réponses reçues, partage d'une intention, recherche dans le cahier (fonctions pures, spec §26).
import type { Jour } from '@core/types.ts';
import { jourLong } from './dates.ts';
import { trier } from './logique.ts';
import { sans, type Mot, type Projet } from './modele.ts';

export interface Recue { cle: string; projet: Projet; titre: string; jour: Jour; mot: string; entiere: boolean }

/** Les demandes et les intentions qui ont reçu une réponse, les plus récentes d'abord. */
export function reponses(projets: Projet[]): Recue[] {
  return projets.flatMap((p) => [
    ...(p.exauce ? [{ cle: p.id, projet: p, titre: p.intention, jour: p.exauce.jour, mot: p.exauce.mot, entiere: true }] : []),
    ...(p.demandes ?? []).filter((d) => d.reponse).map((d) => ({ cle: `${p.id}:${d.id}`, projet: p, titre: d.texte, jour: d.reponse!.jour, mot: d.reponse!.mot, entiere: false }))
  ]).sort((a, b) => b.jour.localeCompare(a.jour));
}

const enBas = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

/** Le texte proposé au partage : l'utilisateur le relit et le corrige avant de l'envoyer. */
export function textePartage(p: Projet, aujourdhui: Jour): string {
  const jours = trier(p.jeunes).filter((j) => j.jour >= aujourdhui && !j.rompu);
  const ouvertes = (p.demandes ?? []).filter((d) => !d.reponse);
  const quoi = p.forme === 'autre' ? ` (${sans(p.quoi)})` : '';
  const quand = jours.length
    ? `Je jeûne${quoi} ${jours[0].jour === aujourdhui ? 'aujourd’hui' : enBas(jourLong(jours[0].jour))}${jours.length > 1 ? `, puis ${jours.length - 1} autre${jours.length > 2 ? 's jours' : ' jour'}` : ''}.`
    : 'Je cherche Dieu dans la prière et le jeûne.';
  return [
    quand,
    `Mon intention : ${p.intention}`,
    ouvertes.length ? ['Je demande :', ...ouvertes.map((d) => `• ${d.texte}`)].join('\n') : '',
    'Veux-tu prier avec moi ?'
  ].filter(Boolean).join('\n\n');
}

export const normaliser = (t: string): string => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/’/g, "'").trim();

/** Les mots du cahier qui contiennent tous les termes cherchés (texte ou intention), sans tenir compte des accents. */
export function chercher(mots: Mot[], requete: string, intentions: Map<string, string>): Mot[] {
  const termes = normaliser(requete).split(/\s+/).filter(Boolean);
  if (!termes.length) return mots;
  return mots.filter((m) => {
    const foin = normaliser(`${m.texte} ${m.projetId ? (intentions.get(m.projetId) ?? '') : ''}`);
    return termes.every((t) => foin.includes(t));
  });
}
