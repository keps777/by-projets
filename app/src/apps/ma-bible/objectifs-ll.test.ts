// Les projets de lecture lus dans Luther Life : sous-projets du point BR, chapitres de l'application et du rapport.
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { aujourdhui } from '../../data/temps.svelte.ts';
import { creerSousProjet } from '../../data/actions/projets.ts';
import { enregistrerTemps } from '../commun/donnees.ts';
import { noterLu } from './journal.ts';
import { lectureParJour, projetsLecture } from './objectifs-ll.ts';

const stock = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => stock.get(k) ?? null, setItem: (k: string, v: string) => stock.set(k, v), removeItem: (k: string) => stock.delete(k) });
beforeEach(async () => { stock.clear(); await magasin.fermer(); await magasin.ouvrir(nouvelId()); });

const br = () => {
  const projet = nouvelId();
  magasin.ecrire('projets', { id: projet, rubrique_id: nouvelId(), numero: 1, nom: 'La lecture de la Bible', ordre: 0, statut: 'actif' });
  magasin.ecrire('points_rapport', { id: nouvelId(), code: 'BR', libelle: 'Lecture de la Bible', projet_id: projet, mesures: [], ordre: 0, actif: true });
  return projet;
};
const sept = (projetId: string) => creerSousProjet({
  projetId, nom: '7 chapitres par jour', debut: aujourdhui(), fin: null, reprisePasse: true,
  metriques: [
    { type: 'nombre', nom: 'Chapitres', unite: 'chapitres', cible: 7, periode_cible: 'jour', sens: 'plus', dans_rapport: true },
    { type: 'reference', nom: 'Passages', unite: '', cible: null, periode_cible: 'jour', sens: 'plus', dans_rapport: true }
  ]
});

describe('les projets de lecture', () => {
  it('sans point BR ni projet : aucune liste, mais les chapitres lus comptent', () => {
    noterLu(42, 3, 'lsg');
    expect(projetsLecture()).toEqual([]);
    expect(lectureParJour().chapitres.get(aujourdhui())).toBe(1);
  });

  it('les sous-projets du point BR, chapitres de l’application et du rapport sans doublon', () => {
    const projet = br();
    sept(projet);
    noterLu(42, 3, 'lsg');
    noterLu(42, 4, 'lsg');
    const [p] = projetsLecture();
    expect(p.nom).toBe('7 chapitres par jour');
    expect(p.mesures.map((m) => [m.cle, m.cible, m.pilote])).toEqual([['nombre:chapitres', 7, true]]);
    expect(p.mesures[0].parJour.get(aujourdhui())).toBe(2);
    // Cinq chapitres notés au rapport (les deux de l'application compris) : on en voit cinq, pas sept.
    enregistrerTemps('BR', aujourdhui(), 600, [{ cle: 'nombre:chapitres', type: 'nombre', num: 5 }]);
    expect(projetsLecture()[0].mesures[0].parJour.get(aujourdhui())).toBe(5);
    expect(lectureParJour().chapitres.get(aujourdhui())).toBe(5);
    expect(lectureParJour().temps.get(aujourdhui())).toBe(600);
  });
});
