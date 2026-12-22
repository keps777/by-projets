// La géométrie des objets dessinés (spec §23) : titre sur la couverture, dos des livres, cadran, roue des cinq minutes.

/** Coupe un titre en lignes pour la couverture ; la dernière finit par « … » quand il en reste. */
export function lignesDeTitre(titre: string, largeur: number, maxLignes: number): string[] {
  const lignes: string[] = [];
  for (const mot of titre.trim().split(/\s+/)) {
    let m = mot;
    const derniere = lignes[lignes.length - 1];
    if (derniere && `${derniere} ${m}`.length <= largeur) { lignes[lignes.length - 1] = `${derniere} ${m}`; continue; }
    while (m.length > largeur) { lignes.push(`${m.slice(0, largeur - 1)}-`); m = m.slice(largeur - 1); }
    if (m) lignes.push(m);
  }
  if (lignes.length <= maxLignes) return lignes;
  const gardees = lignes.slice(0, maxLignes);
  gardees[maxLignes - 1] = `${gardees[maxLignes - 1].slice(0, largeur - 1).replace(/[\s,;:-]+$/, '')}…`;
  return gardees;
}

const hache = (t: string) => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export interface Dos { l: number; h: number; ton: 0 | 1 | 2 | 3 }

/** Le dos d'un livre : plus épais quand il a plus de pages ; hauteur et teinte tirées du titre, toujours les mêmes. */
export function dosDe(titre: string, pages: number | null): Dos {
  const h = hache(titre);
  return { l: Math.round(Math.max(28, Math.min(60, 24 + (pages ?? 120) / 9))), h: 128 + (h % 28), ton: ((h >>> 5) % 4) as Dos['ton'] };
}

export interface Tiret { x1: number; y1: number; x2: number; y2: number; etat: 'fait' | 'ici' | 'reste' }

/** Les 60 graduations du cadran (centre 180, 180). Avec un but, elles le représentent ; sans, une par minute. */
export function tirets(secondes: number, butMinutes: number): Tiret[] {
  const faits = butMinutes > 0 ? Math.min(60, Math.floor((secondes / (butMinutes * 60)) * 60)) : Math.floor(secondes / 60) % 60;
  const r = (v: number) => Math.round(v * 10) / 10;
  return Array.from({ length: 60 }, (_, i) => {
    const a = (i / 60) * 2 * Math.PI - Math.PI / 2;
    const ici = i === Math.min(59, faits);
    const de = ici ? 144 : 150, vers = ici ? 180 : i % 5 === 0 ? 176 : 166;
    return { x1: r(180 + de * Math.cos(a)), y1: r(180 + de * Math.sin(a)), x2: r(180 + vers * Math.cos(a)), y2: r(180 + vers * Math.sin(a)), etat: ici ? 'ici' : i < faits ? 'fait' : 'reste' };
  });
}

/** Un arc de la roue (angles en secondes sur 300, départ en haut, centre 150, 150). */
export function arc(de: number, a: number, rayon = 106, jeu = 1.5): string {
  const point = (deg: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return `${(150 + rayon * Math.cos(rad)).toFixed(1)} ${(150 + rayon * Math.sin(rad)).toFixed(1)}`;
  };
  const d0 = (de / 300) * 360 + jeu, d1 = (a / 300) * 360 - jeu;
  return `M${point(d0)}A${rayon} ${rayon} 0 ${d1 - d0 > 180 ? 1 : 0} 1 ${point(d1)}`;
}
