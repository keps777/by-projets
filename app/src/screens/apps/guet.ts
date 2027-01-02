// Après une touche sur une tuile : si l'application s'ouvre, la page passe en arrière-plan ; sinon rien ne
// bouge, et on propose un secours (spec §49.6). `surEchec(false)` retire la proposition si l'app finit par s'ouvrir.
export const DELAI = 1600;

export function guetter(surEchec: (echec: boolean) => void, delai = DELAI, doc: Document = document): () => void {
  let ouverte = false;
  const parti = () => {
    if (doc.visibilityState !== 'hidden') return;
    ouverte = true;
    surEchec(false);
    arreter();
  };
  const minuteur = setTimeout(() => { if (!ouverte && doc.visibilityState === 'visible') surEchec(true); }, delai);
  function arreter() {
    clearTimeout(minuteur);
    doc.removeEventListener('visibilitychange', parti);
  }
  doc.addEventListener('visibilitychange', parti);
  return arreter;
}
