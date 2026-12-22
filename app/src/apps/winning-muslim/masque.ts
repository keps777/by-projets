// Masquer les prénoms à l'écran (spec §30) : quelqu'un peut regarder par-dessus l'épaule.
const echapper = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Remplace, dans un texte libre, chaque prénom suivi (mot entier, sans égard à la casse) par « ••• ». */
export function masquer(texte: string, prenoms: string[]): string {
  return prenoms.filter((p) => p.trim()).sort((a, b) => b.length - a.length)
    .reduce((t, p) => t.replace(new RegExp(`(?<![\\p{L}\\p{N}])${echapper(p.trim())}(?![\\p{L}\\p{N}])`, 'giu'), '•••'), texte);
}
