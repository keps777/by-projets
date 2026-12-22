// Estimation des décès dans le monde (spec §29). Source : ONU, World Population Prospects 2024, variante moyenne.
export const DECES_PROJETES: Record<number, number> = { 2026: 63_637_314, 2027: 64_625_684 };

/** Année de la projection utilisée : celle du jour, sinon la plus proche connue. */
export function anneeDeProjection(annee: number): number {
  const connues = Object.keys(DECES_PROJETES).map(Number);
  return Math.min(Math.max(annee, Math.min(...connues)), Math.max(...connues));
}

export const decesParJour = (annee: number) => DECES_PROJETES[anneeDeProjection(annee)] / 365;

/** Décès estimés depuis minuit (`secondes` écoulées dans la journée locale). */
export const decesDepuisMinuit = (annee: number, secondes: number) => Math.floor((decesParJour(annee) * secondes) / 86_400);

export interface Point { x: number; y: number; etat: 'plein' | 'ici' | 'vide' }

/** La journée en points (un pour mille personnes), remplis colonne par colonne : le dernier atteint est « ici ». */
export function pointsDuJour(annee: number, deces: number, lignes = 8): Point[] {
  const total = Math.round(decesParJour(annee) / 1000);
  const colonnes = Math.ceil(total / lignes);
  const pas = 374.2 / (colonnes - 1);
  const ici = Math.min(total - 1, Math.floor(deces / 1000));
  return Array.from({ length: total }, (_, i) => ({
    x: Math.round((8.9 + Math.floor(i / lignes) * pas) * 10) / 10,
    y: 9 + (i % lignes) * 17,
    etat: i < ici ? 'plein' : i === ici ? 'ici' : 'vide'
  }));
}

/** 103158 → « 103 158 » (espace fine insécable). */
export const enMilliers = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, '\u202f');
