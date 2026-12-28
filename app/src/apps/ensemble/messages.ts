// Les messages préparés (spec §40) : à relire, copier ou ouvrir dans WhatsApp. Rien ne part seul.
import { numeroWhatsApp } from '../perseverer/telephone.ts';
import { creneaux, jourCourt, plage } from './projets.ts';
import type { Projet, Sujet } from './modele.ts';

export const invitation = (nom: string) => `Salut ${nom}, on prie ensemble ? Dis-moi le moment qui te convient.`;

export function demande(p: Projet): string {
  if (p.type === 'jours') return `Je prie « ${p.nom} » : ${p.jours} jours. Tu pries avec moi ?`;
  if (p.type === 'veille') return `${p.nom}, le ${jourCourt(p.jour)} de ${plage(p)}. Tu viens prier avec nous ?`;
  const libres = creneaux(p).filter((c) => !c.qui);
  const heures = libres.map((c) => `• ${jourCourt(c.jour)}, ${c.heure} h`).join('\n');
  return libres.length ? `${p.nom} : une chaîne de prière. Quelle heure prends-tu ?\n${heures}` : `${p.nom} : toutes les heures sont prises. Merci de prier avec nous.`;
}

export const grace = (s: Sujet) => `Rendons grâce : « ${s.texte} » est exaucé.${s.reponse ? `\n« ${s.reponse} »` : ''}`;

/** Ouvre WhatsApp avec le message ; sans numéro reconnu, WhatsApp demande à qui. */
export const lienMessage = (texte: string, tel = ''): string => `https://wa.me/${numeroWhatsApp(tel) ?? ''}?text=${encodeURIComponent(texte)}`;
