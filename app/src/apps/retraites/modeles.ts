// Les trois programmes de départ (spec §39.2), modifiables. « 24 heures » reprend les repères de la retraite de Luther Life.
import { ajouterJours, jourSemaine } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import type { Bloc, Genre } from './modele.ts';

export type CleModele = '3h' | 'jour' | '24h';
type Ligne = [Genre, string, number];

export const MODELES: Record<CleModele, { nom: string; heure: number; lignes: Ligne[] }> = {
  '3h': {
    nom: '3 heures', heure: 540, lignes: [
      ['priere', 'Me poser devant Dieu', 15], ['bible', 'Lire lentement', 30], ['silence', 'Écouter', 20], ['priere', 'Prier mes sujets', 45],
      ['repos', 'Pause', 10], ['priere', 'Intercéder', 30], ['bible', 'Méditer un passage', 15], ['priere', 'Merci', 15]
    ]
  },
  jour: {
    nom: 'Une journée', heure: 540, lignes: [
      ['priere', 'Me poser devant Dieu', 30], ['bible', 'Lire lentement', 75], ['silence', 'Écouter', 30], ['priere', 'Prier mes sujets', 60],
      ['repos', 'Repas et silence', 60], ['repos', 'Marche', 30], ['bible', 'Méditer un passage', 60], ['priere', 'Intercéder', 75],
      ['silence', 'Relire ce que j’ai reçu', 30], ['priere', 'Merci', 30]
    ]
  },
  '24h': {
    nom: '24 heures', heure: 360, lignes: [
      ['priere', 'Me poser devant Dieu', 30], ['bible', 'Lire lentement', 90], ['priere', 'Adorer et remercier', 60], ['silence', 'Écouter', 60],
      ['repos', 'Pause', 15], ['priere', 'Prier mes sujets', 90], ['bible', 'Méditer un passage', 45], ['repos', 'Repas et silence', 60],
      ['silence', 'Écrire et écouter', 60], ['priere', 'Intercéder', 60], ['repos', 'Marche', 30], ['bible', 'Lire', 90],
      ['priere', 'Me repentir et me donner', 90], ['repos', 'Repas', 60], ['priere', 'Prier librement', 90], ['silence', 'Relire la journée', 30],
      ['repos', 'Nuit', 450], ['priere', 'Merci et clôture', 30]
    ]
  }
};
export const CLES_MODELES = Object.keys(MODELES) as CleModele[];

export const blocsDuModele = (cle: CleModele, id: () => string): Bloc[] =>
  MODELES[cle].lignes.map(([genre, titre, minutes]) => ({ id: id(), genre, titre, minutes }));

/**
 * Un programme pour une durée choisie à la main (spec §39.2) : le modèle le plus proche, étiré à la durée,
 * par tranches de 5 min ; 45 min ou moins, un seul bloc de prière.
 */
export function blocsPourDuree(minutes: number, id: () => string): Bloc[] {
  if (minutes <= 45) return minutes > 0 ? [{ id: id(), genre: 'priere', titre: 'Prier', minutes }] : [];
  const base = blocsDuModele(minutes < 360 ? '3h' : minutes < 960 ? 'jour' : '24h', id);
  const total = base.reduce((s, b) => s + b.minutes, 0);
  const blocs = base.map((b) => ({ ...b, minutes: Math.max(5, Math.round((b.minutes * minutes) / total / 5) * 5) }));
  // L'écart d'arrondi va au plus long bloc : le total est exactement celui demandé.
  const long = blocs.reduce((a, b) => (b.minutes > a.minutes ? b : a));
  long.minutes += minutes - blocs.reduce((s, b) => s + b.minutes, 0);
  return blocs;
}

/** Le jour proposé : le prochain samedi après aujourd'hui (comme Luther Life). */
export const prochainSamedi = (jour: Jour): Jour => ajouterJours(jour, ((5 - jourSemaine(jour) + 7) % 7) || 7);
