import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { toutesLesNotes } from '../../data/actions/notes.ts';
import * as depot from './depot.ts';
import { ETAPES_EXEMPLE } from './modele.ts';

beforeEach(async () => { await magasin.fermer(); await magasin.ouvrir(nouvelId()); });

const saisie = { type: 'passeport' as const, nom: ' Passeport ', titulaire: '', echeance: '2027-06-14', original: 'Classeur', delaiMois: 3 };

describe('fiches des papiers', () => {
  it('crée, corrige et supprime', () => {
    const id = depot.creer(saisie);
    expect(depot.papiers()).toHaveLength(1);
    expect(depot.papier(id)).toMatchObject({ nom: 'Passeport', etapes: [], historique: [] });
    depot.corriger(id, { ...saisie, echeance: '' });
    expect(depot.papier(id)!.echeance).toBeNull();
    expect(toutesLesNotes()).toHaveLength(1);
    depot.supprimer(id);
    expect(depot.papiers()).toEqual([]);
  });
  it('tient le chemin et l’historique, puis renouvelle', () => {
    const id = depot.creer(saisie);
    depot.poserExemple(id);
    depot.poserExemple(id);
    expect(depot.papier(id)!.etapes.map((e) => e.nom)).toEqual(ETAPES_EXEMPLE);
    const [a, b] = depot.papier(id)!.etapes;
    depot.corrigerEtape(id, a.id, { faitLe: '2026-12-18' });
    depot.retirerEtape(id, b.id);
    depot.ajouterEtape(id, 'Les photos', '2027-01-15');
    depot.ajouterEvenement(id, '2026-01-02', 'Appel');
    const ev = depot.papier(id)!.historique[0];
    depot.corrigerEvenement(id, ev.id, '2026-01-03', 'Appel au bureau');
    depot.renouveler(id, '2027-04-02', '2037-04-01');
    const p = depot.papier(id)!;
    expect(p.echeance).toBe('2037-04-01');
    expect(p.etapes).toHaveLength(ETAPES_EXEMPLE.length);
    expect(p.etapes.every((e) => !e.faitLe && !e.avant)).toBe(true);
    expect(p.historique.map((e) => e.texte)).toEqual(['Renouvelé. Ancienne échéance : 14 juin 2027.', 'Appel au bureau']);
    depot.retirerEvenement(id, ev.id);
    expect(depot.papier(id)!.historique).toHaveLength(1);
  });
});
