// Les volumes des images de « Bâtir » : couleurs de relief.css, faces pleines (dessus, face, côté).
export interface Volume { dessus: string; face: string; cote: string; encre: string }
export const CLAIR: Volume = { dessus: 'var(--fort-1)', face: 'var(--fort-2)', cote: 'var(--fort-3)', encre: 'var(--sur-fort)' };
export const ROUGE: Volume = { dessus: 'var(--rouge-1)', face: 'var(--rouge-2)', cote: 'var(--rouge-3)', encre: 'var(--sur-rouge)' };
export const DOUX: Volume = { dessus: 'var(--doux-1)', face: 'var(--doux-2)', cote: 'var(--doux-3)', encre: 'var(--encre)' };
export const VIDE: Volume = { dessus: 'var(--sol)', face: 'var(--sol)', cote: 'var(--ombre)', encre: 'var(--gris)' };
export type Point = [number, number];
export const trace = (pts: Point[]): string => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')}Z`;
