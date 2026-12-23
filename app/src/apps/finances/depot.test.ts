import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { charger, ecrireEnveloppe, ecrireObjectif, ecrireRevenu, ecrireVirement, marquerPayee, supprimerEnveloppe, supprimerObjectif, supprimerRevenu, validerPaie } from './depot.ts';
import { ecrireFiche } from '../commun/donnees.ts';
import { reserveAvant } from './logique/factures.ts';
import { proposer } from './logique/repartition.ts';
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
  it('un revenu vers un objectif y est mis de côté, et le retirer le retire', () => {
    ecrireObjectif(objectif);
    ecrireRevenu({ id: 'r', jour: '2026-12-20', cents: 1000, libelle: '', env: null, objectif: 'm', dime: 100 });
    expect(misDeCote(objectif, charger().versements)).toBe(1500);
    supprimerRevenu('r');
    expect(misDeCote(objectif, charger().versements)).toBe(500);
  });
  it('supprimer une enveloppe retire les déplacements qui la citent', () => {
    ecrireEnveloppe({ id: 'a', nom: 'A', parPaie: 1, ordre: 1 });
    ecrireVirement({ id: 'v', paie: '2026-12-18', jour: '2026-12-20', de: 'a', vers: 'b', cents: 100 });
    supprimerEnveloppe('a');
    expect(charger().virements).toEqual([]);
  });
  it('lit les fiches de la première version telles quelles', () => {
    ecrireFiche('finances:reglages', { ref: '2026-12-18', paie: 240000, dimePct: 10, offrande: 6000 });
    ecrireFiche('finances:env:n', { id: 'n', nom: 'N', parPaie: 22000, ordre: 1 });
    ecrireFiche('finances:fac:f', { id: 'f', nom: 'Loyer', cents: 130000, rythme: 'mois', debut: '2027-01-03' });
    ecrireFiche('finances:obj:m', { ...objectif, parPaie: 30000 });
    ecrireFiche('finances:paie:2026-12-18', { jour: '2026-12-18', validee: true, montant: 240000, dime: 24000, offrande: 6000, objectifs: { m: 30000 }, charges: 0, enveloppes: { n: 22000 } });
    const t = charger();
    expect(t.paies.get('2026-12-18')?.validee).toBe(true);
    // Lissage actif par défaut ; une ancienne paie sans « échu » ne change pas la réserve.
    expect(reserveAvant(t.reglages!, t.factures, t.paies, '2027-01-01')).toBe(0);
    const p = proposer('2027-01-01', { ...t, reglages: t.reglages! });
    expect(p).toMatchObject({ dime: 24000, charges: 130000, echu: 130000, objectifs: { m: 30000 } });
    expect(t).toMatchObject({ revenus: [], virements: [] });
  });
});
