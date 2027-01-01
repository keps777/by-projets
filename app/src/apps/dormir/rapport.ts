// Les nuits vont au sous-projet « Dormir » ou « Sommeil » de Luther Life, s'il suit le temps (spec §50).
import { idSaisieValeur, uuidDeterministe } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { jourDe, minutes, type Nuit } from './logique.ts';

/** Le sous-projet qui reçoit les nuits : aucun autre sous-projet du même projet ne doit suivre le temps. */
export function cible(): { nom: string; projet: string } | null {
  const vivant = <T extends { supprime_le?: string | null }>(l: T) => !l.supprime_le;
  const temps = new Set(magasin.lignes.metriques.filter((m) => vivant(m) && m.cle === 'temps').map((m) => m.sous_projet_id));
  const suivis = magasin.lignes.sous_projets.filter((s) => vivant(s) && s.statut === 'en_cours' && temps.has(s.id));
  const s = suivis.find((x) => /^\s*(dormir|sommeil)/i.test(x.nom) && suivis.every((y) => y.id === x.id || y.projet_id !== x.projet_id));
  return s ? { nom: s.nom, projet: s.projet_id } : null;
}

const idSaisie = (coucher: string) => uuidDeterministe(`dormir:${coucher}`);

export function oublier(coucher: string): void {
  const sid = idSaisie(coucher);
  magasin.supprimer('saisie_valeurs', magasin.lignes.saisie_valeurs.filter((v) => v.saisie_id === sid).map((v) => v.id));
  magasin.supprimer('saisies', sid);
}

export function refleter(n: Nuit): void {
  const c = cible();
  if (!c) return;
  const sid = idSaisie(n.coucher);
  const ops: Parameters<typeof magasin.ecrireLot>[0] = [
    ['saisies', { id: sid, projet_id: c.projet, occurrence_id: null, jour: jourDe(n.lever), source: 'minuteur', note: null, approx: false }],
    ['saisie_valeurs', { id: idSaisieValeur(sid, 'temps'), saisie_id: sid, cle: 'temps', valeur_num: minutes(n) * 60, valeur_txt: null, detail: null }]
  ];
  // Une nuit retirée puis refaite reprend les mêmes lignes.
  magasin.ecrireLot(ops, new Set(ops.map(([, b]) => b.id)));
}
