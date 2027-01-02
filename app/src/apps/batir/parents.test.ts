import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { estDeLivre } from '../../data/actions/livres.ts';
import { aujourdhui } from '../../data/temps.svelte.ts';
import * as p from './parents.ts';
import * as pd from './parents-depot.ts';
import * as d from './depot.ts';
import * as b from './magasin.ts';
import { ongletsDuLien, surtitreDe } from './liens.ts';
import { PRIERE_PARENTS } from './propositions.ts';

const famille = (pere: string | null, mere: string | null): p.Famille => ({
  pere: { suivi: pere !== null, nom: pere ?? '' },
  mere: { suivi: mere !== null, nom: mere ?? '' }
});
const moment = (jour: string, qui?: 'pere' | 'mere', vecu = true) => ({ id: jour, titre: 'Un repas', jour, detail: '', vecu, appris: '', cree: jour, qui });

describe('les textes ne supposent rien', () => {
  it('dit « mon père », « ma mère » ou le prénom donné', () => {
    expect([p.nomParent(famille('', ''), 'pere'), p.nomParent(famille('', 'Rébecca'), 'mere')]).toEqual(['Mon père', 'Rébecca']);
    expect(p.pourQui(famille(null, ''))).toBe('ta mère');
    expect(p.pourQui(famille('', ''))).toBe('tes parents');
    expect(p.pourQui(famille('Isaac', ''), 'pere')).toBe('Isaac');
    expect(p.resume(famille(null, null))).toBe('Mon père, ma mère');
    expect(p.titreDesMots(famille(null, ''))).toBe('Ce qu’elle m’a dit');
    expect(p.titreDesMots(famille('', ''))).toBe('Ce qu’ils m’ont dit');
  });
  it('propose les dates de ceux que je suis seulement', () => {
    expect(p.ideesDeDates(famille('', 'Anne'))).toEqual(['Anniversaire de mon père', 'Anniversaire d’Anne', 'Leur mariage', 'Un jour important']);
    expect(p.ideesDeDates(famille(null, ''))).toEqual(['Anniversaire de ma mère', 'Un jour important']);
  });
});

describe('les jours sans nouvelles', () => {
  const dits = [{ id: 'a', texte: 'Prends soin de toi', jour: '2027-01-08', qui: 'mere' as const }];
  const d0 = { echanges: ['2027-01-01'], dits, moments: [moment('2027-01-05'), moment('2027-01-09', 'mere', false), moment('2027-02-01', 'pere')] };
  it('comptent le dernier échange noté, la parole ou le moment vécu de chacun', () => {
    expect(p.joursSansNouvelles('pere', d0, '2027-01-10')).toBe(5);
    expect(p.joursSansNouvelles('mere', d0, '2027-01-10')).toBe(2);
    expect(p.joursSansNouvelles('pere', { echanges: [], dits: [], moments: [] }, '2027-01-10')).toBeNull();
  });
  it('passent au rouge à partir de sept', () => {
    expect(p.nouvelles(null)).toEqual({ chiffre: '—', mot: 'aucun échange noté', alerte: false });
    expect(p.nouvelles(0)).toEqual({ chiffre: '0', mot: 'parlé aujourd’hui', alerte: false });
    expect(p.nouvelles(1)).toEqual({ chiffre: '1', mot: 'jour sans nouvelles', alerte: false });
    expect(p.nouvelles(7)).toEqual({ chiffre: '7', mot: 'jours sans nouvelles', alerte: true });
  });
});

describe('la prière du jour', () => {
  const sujet = (texte: string, qui?: 'pere' | 'mere', exauce?: string) => ({ id: texte, texte, pour: 'eux' as const, cree: '2027-01-01', porte: [], qui, exauce });
  it('prend mes sujets à tour de rôle, sans les exaucés ni ceux d’un parent que je ne suis pas', () => {
    const l = [sujet('Son travail', 'pere'), sujet('Sa santé', 'mere'), sujet('Fait', 'mere', '2027-01-02')];
    const pris = [0, 1].map((saut) => p.priereDuJour('2027-01-10', saut, l, famille(null, ''), PRIERE_PARENTS));
    expect(pris[0]).toEqual({ texte: 'Sa santé', qui: 'mere' });
    expect(pris.map((x) => x.texte)).not.toContain('Son travail');
    expect(pris.map((x) => x.texte)).not.toContain('Fait');
  });
  it('propose, pour l’un puis pour l’autre, tant que je n’ai rien écrit', () => {
    const jours = ['2027-01-10', '2027-01-11'].map((j) => p.priereDuJour(j, 0, [], famille('', ''), PRIERE_PARENTS));
    expect(new Set(jours.map((x) => x.qui))).toEqual(new Set(['pere', 'mere']));
    expect(p.priereDuJour('2027-01-10', 0, [], famille(null, null), PRIERE_PARENTS).qui).toBeUndefined();
  });
});

describe('ce qui est gardé', () => {
  beforeEach(async () => { await magasin.fermer(); await magasin.ouvrir(nouvelId()); b.choisir(b.PARENTS); });

  it('commence vide et n’écrit rien tant que je ne note rien', () => {
    expect(b.genre()).toBe('parents');
    expect(b.titre()).toBe('Mes parents et Moi');
    expect(pd.familleDesParents()).toEqual(p.familleVide());
    expect(b.pierres()).toEqual([]);
    expect(magasin.lignes.notes).toHaveLength(0);
    expect(surtitreDe('parents')).toBe('Bâtir · Mes parents');
    expect(ongletsDuLien('parents').map((o) => o[1])).toEqual(['Aujourd’hui', 'Prière', 'Honorer', 'Souvenirs']);
  });
  it('reste à part des personnes, dans des fiches cachées, et s’efface seul', () => {
    const luc = b.ajouterPersonne('Silas', 'codisciple');
    b.choisir(b.PARENTS);
    pd.ecrireParent('mere', { suivi: true, nom: 'Anne' });
    pd.ecrireParent('mere', { tel: '+1 555 010 0000' });
    pd.basculerEchangeAvec('mere');
    d.sujets.garder({ id: 's', texte: 'Sa santé', pour: 'eux', cree: aujourdhui(), porte: [], qui: 'mere' });
    d.porter('s');
    expect(pd.familleDesParents().mere).toEqual({ suivi: true, nom: 'Anne', tel: '+1 555 010 0000' });
    expect(pd.familleDesParents().pere.suivi).toBe(false);
    expect(pd.echangesAvec('mere')).toEqual([aujourdhui()]);
    expect(pd.echangesAvec('pere')).toEqual([]);
    expect(b.personnes().map((x) => x.id)).toEqual([luc]);
    expect(magasin.lignes.notes.every((n) => estDeLivre(n))).toBe(true);
    pd.basculerEchangeAvec('mere');
    expect(pd.echangesAvec('mere')).toEqual([]);
    b.toutEffacer();
    expect(pd.familleDesParents()).toEqual(p.familleVide());
    expect(b.personnes().map((x) => x.id)).toEqual([luc]);
  });
});
