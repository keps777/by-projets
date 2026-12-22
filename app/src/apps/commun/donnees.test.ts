import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { estDeLivre } from '../../data/actions/livres.ts';
import { BASE_FICHES, ajouterNote } from '../../data/actions/notes.ts';
import { PREFIXES, ecrireFiche, enregistrerTemps, fiches, lireFiche, supprimerFiche, tempsParJour } from './donnees.ts';

beforeEach(async () => { await magasin.fermer(); await magasin.ouvrir(nouvelId()); });

describe('fiches des applications', () => {
  it('crée, relit, corrige et supprime sans doublon', () => {
    ecrireFiche('rdqd:r:2026-12-22', { n: 1 });
    ecrireFiche('rdqd:r:2026-12-22', { n: 2 });
    expect(fiches('rdqd:')).toHaveLength(1);
    expect(lireFiche<{ n: number }>('rdqd:r:2026-12-22')).toEqual({ n: 2 });
    supprimerFiche('rdqd:r:2026-12-22');
    expect(fiches('rdqd:')).toHaveLength(0);
  });
  it('ne prend pas de numéro du Carnet', () => {
    expect(ajouterNote({ texte: 'une', origine: 'libre' })!.numero).toBe(1);
    ecrireFiche('rdqd:a', 1);
    ecrireFiche('rdqd:b', 2);
    expect(ajouterNote({ texte: 'deux', origine: 'libre' })!.numero).toBe(2);
    expect(fiches('rdqd:').map((f) => f.note.numero)).toEqual([BASE_FICHES + 1, BASE_FICHES + 2]);
  });
  it('reste absente du Carnet et des notes du jour', () => {
    for (const p of Object.values(PREFIXES)) expect(estDeLivre({ source_label: p + 'x' })).toBe(true);
  });
});

describe('temps d’un point', () => {
  it('s’ajoute au jour du projet ; sans point, rien n’est écrit', () => {
    expect(enregistrerTemps('PA', '2026-12-22', 60)).toBeNull();
    const projet = nouvelId();
    magasin.ecrire('points_rapport', { id: nouvelId(), code: 'PA', libelle: 'Prière seule', projet_id: projet, mesures: [], ordre: 0, actif: true });
    enregistrerTemps('PA', '2026-12-22', 60);
    enregistrerTemps('PA', '2026-12-22', 120);
    expect(tempsParJour('PA').get('2026-12-22')).toBe(180);
  });
});
