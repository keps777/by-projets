// Une seule source de vérité avec Finances : pas de doublon, pas de double compte (spec §41).
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { charger, ecrireDon, ecrirePaie, ecrireReglages, idDon, supprimerDon } from '../finances/depot.ts';
import { enAttente } from '../finances/logique/donner.ts';
import { annotations, corriger, ecrireEngagement, engagements, marquer, noter, supprimerEngagement, supprimerGeste } from './depot.ts';
import { dus, totalReste, type Geste } from './logique.ts';
import { accorder } from './rapport.ts';

const JOUR = '2026-12-28';
const PAIE = '2026-12-25';
const geste = (x: Partial<Geste> = {}): Geste => ({ type: 'dime', cents: 20000, jour: JOUR, libelle: '', pourPaie: true, ...x });
const reglages = () => ecrireReglages({ ref: PAIE, paie: 200000, dimePct: 10, offrande: 5000 });
const reste = () => totalReste(dus(charger(), JOUR));

/** Le point DON-DIEU : ce que le rapport additionne, jour par jour. */
function rapport(): Record<string, [oui: number, cents: number]> {
  const r: Record<string, [number, number]> = {};
  for (const s of magasin.lignes.saisies.filter((x) => x.projet_id === 'projet-don')) {
    const t = (r[s.jour] ??= [0, 0]);
    for (const v of magasin.lignes.saisie_valeurs.filter((x) => x.saisie_id === s.id)) t[v.cle === 'oui_non' ? 0 : 1] += Number(v.valeur_num);
  }
  return r;
}

beforeEach(async () => {
  await magasin.fermer();
  await magasin.ouvrir(nouvelId());
  magasin.ecrire('points_rapport', { id: nouvelId(), code: 'DON-DIEU', libelle: 'Don à Dieu', ordre: 0, actif: true, projet_id: 'projet-don', mesures: [{ cle: 'oui_non', sous_projet_id: null }, { cle: 'montant:montantdonne', sous_projet_id: null }] });
});

describe('avec Finances', () => {
  it('noté ici, c’est donné dans Finances : une seule fiche, comptée une fois', () => {
    reglages();
    noter(geste(), {}, JOUR);
    expect(charger().dons).toMatchObject([{ id: idDon('dime', PAIE), paie: PAIE, cents: 20000 }]);
    expect(reste()).toBe(5000);
    expect(rapport()).toEqual({ [JOUR]: [1, 20000] });
  });

  it('noté dans Finances, c’est donné ici et au rapport', () => {
    reglages();
    ecrireDon({ id: idDon('dime', PAIE), type: 'dime', paie: PAIE, jour: JOUR, cents: 20000, libelle: '' });
    accorder(charger().dons);
    accorder(charger().dons);
    expect(reste()).toBe(5000);
    expect(rapport()).toEqual({ [JOUR]: [1, 20000] });
  });

  it('une partie ici puis « tout » dans Finances : ni doublon ni double compte', () => {
    reglages();
    noter(geste({ cents: 5000, jour: '2026-12-26' }), {}, JOUR);
    // Finances complète en remplaçant la fiche de la paie par le total dû.
    ecrireDon({ id: idDon('dime', PAIE), type: 'dime', paie: PAIE, jour: JOUR, cents: 20000, libelle: '' });
    expect(charger().dons).toHaveLength(1);
    expect(rapport()).toEqual({ '2026-12-26': [1, 5000], [JOUR]: [1, 15000] });
  });

  it('annuler puis refaire le même jour revient au rapport une seule fois', () => {
    reglages();
    const d = { id: idDon('offrande', PAIE), type: 'offrande' as const, paie: PAIE, jour: JOUR, cents: 5000, libelle: '' };
    ecrireDon(d);
    supprimerDon(d.id);
    expect(rapport()).toEqual({});
    ecrireDon(d);
    expect(rapport()).toEqual({ [JOUR]: [1, 5000] });
  });

  it('marquer une ligne « à donner » l’acquitte', () => {
    reglages();
    marquer(dus(charger(), JOUR).find((d) => d.type === 'offrande')!, JOUR);
    expect(reste()).toBe(20000);
    expect(charger().dons).toHaveLength(1);
  });

  it('une dîme en attente sur une ancienne paie est acquittée pour Finances aussi', () => {
    reglages();
    ecrirePaie({ jour: '2026-12-11', validee: true, montant: 180000, dime: 18000, offrande: 0, objectifs: {}, charges: 0, enveloppes: {} });
    const attente = () => { const t = charger(); return enAttente(t.paies, t.revenus, t.dons, PAIE); };
    expect(attente()).toHaveLength(1);
    noter(geste({ cents: 18000 }), {}, JOUR);
    expect(attente()).toEqual([]);
    expect(reste()).toBe(25000);
    expect(charger().dons).toMatchObject([{ id: 'dime-2026-12-11' }]);
  });

  it('corriger le jour ou le montant remplace au rapport ; supprimer retire', () => {
    const [d] = noter(geste({ type: 'autre', cents: 4000 }), { temoignage: 'Paix' }, JOUR);
    corriger({ ...d, jour: '2026-12-27' }, { temoignage: 'Paix' });
    expect(rapport()).toEqual({ '2026-12-27': [1, 4000] });
    corriger({ ...d, jour: '2026-12-27', cents: 1000 }, {});
    expect(rapport()).toEqual({ '2026-12-27': [1, 1000] });
    supprimerGeste(d.id);
    expect(charger().dons).toEqual([]);
    expect(annotations()).toEqual({});
    expect(rapport()).toEqual({});
  });
});

describe('sans Finances configuré', () => {
  it('on note quand même, et le don est lisible par Finances', () => {
    noter(geste({ cents: 1500, libelle: 'Église' }), {}, JOUR);
    expect(charger().reglages).toBeNull();
    expect(charger().dons).toMatchObject([{ type: 'dime', paie: null, cents: 1500, libelle: 'Église' }]);
    expect(rapport()).toEqual({ [JOUR]: [1, 1500] });
  });

  it('deux dons le même jour s’additionnent', () => {
    noter(geste({ cents: 1000 }), {}, JOUR);
    noter(geste({ type: 'offrande', cents: 500 }), {}, JOUR);
    expect(rapport()).toEqual({ [JOUR]: [2, 1500] });
  });
});

describe('engagements', () => {
  it('un don pour un engagement ne touche pas la paie ; supprimer l’engagement garde le don', () => {
    reglages();
    ecrireEngagement({ id: 'e', genre: 'promesse', titre: ' Toit ', cible: 10000, echeance: null, priere: '', temoignage: '', cree: JOUR, tenu: null });
    expect(engagements()).toMatchObject([{ titre: 'Toit' }]);
    const [d] = noter(geste({ type: 'offrande', cents: 3000 }), { engagement: 'e', priere: 'Que ce toit tienne' }, JOUR);
    expect(d.paie).toBeNull();
    expect(reste()).toBe(25000);
    expect(annotations()[d.id]).toEqual({ engagement: 'e', priere: 'Que ce toit tienne' });
    supprimerEngagement('e');
    expect(engagements()).toEqual([]);
    expect(annotations()[d.id]).toEqual({ priere: 'Que ce toit tienne' });
    expect(charger().dons).toHaveLength(1);
  });
});
