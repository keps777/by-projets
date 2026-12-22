import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { charger, ecrireEnveloppe, ecrireObjectif, marquerPayee, supprimerObjectif, validerPaie } from './depot.ts';
import { misDeCote } from './logique/objectifs.ts';
import type { Objectif, Paie } from './logique/types.ts';

beforeEach(async () => { await magasin.fermer(); await magasin.ouvrir(nouvelId()); });

const objectif: Objectif = { id: 'm', nom: 'M', genre: 'maison', cible: 100000, echeance: '2028-06', deja: 500, parPaie: null, postes: [], ordre: 1 };
const paie: Paie = { jour: '2026-12-18', validee: false, montant: 240000, dime: 24000, offrande: 0, charges: 0, objectifs: { m: 3000 }, enveloppes: {} };

describe('fiches de Finances', () => {
  it('part de rien', () => {
    expect(charger()).toMatchObject({ reglages: null, enveloppes: [], objectifs: [], depenses: [] });
  });
  it('revalider une paie ne met pas de côté deux fois', () => {
    ecrireObjectif(objectif);
    validerPaie(paie);
    validerPaie(paie);
    expect(misDeCote(objectif, charger().versements)).toBe(3500);
    validerPaie({ ...paie, objectifs: { m: 0 } });
    expect(misDeCote(objectif, charger().versements)).toBe(500);
    expect(charger().paies.get('2026-12-18')?.validee).toBe(true);
  });
  it('supprimer un objectif retire son historique ; une facture payée se démarque', () => {
    ecrireObjectif(objectif);
    validerPaie(paie);
    supprimerObjectif('m');
    expect(charger()).toMatchObject({ objectifs: [], versements: [] });
    expect(charger().paies.get('2026-12-18')?.objectifs).toEqual({});
    ecrireEnveloppe({ id: 'b', nom: 'B', parPaie: 1, ordre: 2 });
    ecrireEnveloppe({ id: 'a', nom: 'A', parPaie: 1, ordre: 1 });
    expect(charger().enveloppes.map((e) => e.id)).toEqual(['a', 'b']);
    marquerPayee('f', '2027-01-01', true);
    expect(charger().payees.has('f:2027-01-01')).toBe(true);
    marquerPayee('f', '2027-01-01', false);
    expect(charger().payees.size).toBe(0);
  });
});
