// La journée de jeûne : moments de prière, arc (fonctions pures, spec §26).
import { FORMES, MOMENTS_MAX, type Forme, type Jeune, type Projet } from './modele.ts';

export interface Moment { minutes: number; nom: string }

/** Les heures proposées : au début, à midi, à la fin ; matin, midi et soir pour « autre ». */
export function heuresProposees(forme: Forme): number[] {
  if (forme === 'repas') return [12 * 60];
  if (forme === 'autre') return [7 * 60, 12 * 60, 20 * 60];
  return [FORMES[forme].debut, 12 * 60, FORMES[forme].fin];
}

/** Heures choisies, propres et rangées (4 au plus) ; à défaut, les heures proposées. */
export function heuresDe(p: Pick<Projet, 'heures'>, forme: Forme): number[] {
  const h = [...new Set((p.heures ?? []).filter((x) => Number.isInteger(x) && x >= 0 && x < 24 * 60))].sort((a, b) => a - b).slice(0, MOMENTS_MAX);
  return h.length ? h : heuresProposees(forme);
}

function nomMoment(minutes: number, forme: Forme): string {
  if (forme !== 'autre' && forme !== 'repas' && minutes === FORMES[forme].fin) return 'prière pour rompre';
  if (minutes < 11 * 60) return 'prière du matin';
  if (minutes < 14 * 60) return 'prière de midi';
  if (minutes < 17 * 60) return 'prière de l’après-midi';
  return 'prière du soir';
}

export const moments = (p: Pick<Projet, 'heures'>, forme: Forme): Moment[] => heuresDe(p, forme).map((minutes) => ({ minutes, nom: nomMoment(minutes, forme) }));

export const prochainMoment = (liste: Moment[], minutes: number): Moment | null => liste.find((m) => m.minutes > minutes) ?? null;

/** Part écoulée de la fenêtre, de 0 à 1. */
export const avancement = (forme: Forme, minutes: number): number =>
  Math.min(1, Math.max(0, (minutes - FORMES[forme].debut) / (FORMES[forme].fin - FORMES[forme].debut)));

/** Un moment est « prié » si une prière notée dans les deux heures lui est plus proche qu'à tout autre moment. */
export function prie(jeune: Jeune, m: Moment, liste: Moment[]): boolean {
  return jeune.prieres.some((p) => {
    const ecart = Math.abs(p - m.minutes);
    return ecart <= 120 && liste.every((x) => x.minutes === m.minutes || Math.abs(p - x.minutes) >= ecart);
  });
}

/** « 07:30 » ↔ minutes. */
export const enChamp = (minutes: number): string => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
export function duChamp(t: string): number | null {
  const m = /^(\d{1,2}):(\d{2})/.exec(t);
  return m && Number(m[1]) < 24 && Number(m[2]) < 60 ? Number(m[1]) * 60 + Number(m[2]) : null;
}
