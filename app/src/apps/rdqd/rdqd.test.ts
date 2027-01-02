// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { aujourdhui } from '../../data/temps.svelte.ts';
import { obeissancesDuJour } from '../../data/actions/obeissances.ts';
import { tempsParJour } from '../commun/donnees.ts';
import { analyser, versTexte, duree } from './texte.ts';
import { ajouterPoint, fixerPlage, nettoyerBlocs, peutEtendre, refBloc, titreRefs, type Bloc, type Rencontre } from './modele.ts';
import { apres, avancee, chercher, chrono, finRetenue, proposer, repriseDe, type Projet } from './suite.ts';
import { corrigerHeures, enCours, importer, rencontres, supprimer } from './etat.svelte.ts';
import { livreRdqd, pagesRdqd } from './cahier-ll.ts';

const bloc = (de: number, a: number, points: string[] = [], c = 3, l = 43): Bloc =>
  ({ id: `b${l}.${c}.${de}`, l, c, de, a, cite: `texte ${de}`, nb: 26, points: points.map((t, i) => ({ id: `p${de}-${i}`, g: 'point', cle: false, t })) });

const rencontre = (o: Partial<Rencontre> = {}): Rencontre => ({
  id: 'r1', jour: '2026-12-21', debut: 21 * 60 + 47, fin: 22 * 60 + 48, secondes: 61 * 60, blocs: [], libre: '', priere: '', pas: '', pasJour: null,
  obeissance: null, projet: null, saisie: null, reprise: null, source: 'app', ...o
});

const EXEMPLE = `RDQD, 21/12/26
21h47-22h48 (1h01)

Actes 3:6-7 « Alors Pierre lui dit: Je n’ai ni argent, ni or; mais ce que j’ai, je te le donne… »
1. Ce que j’ai, je te le donne. Pierre avait la guérison imposée au nom de Jésus-Christ de Nazareth.
2. Il lui a donné cela en le commandant.

Actes 3:12 « Pierre, voyant cela, dit au peuple… »
1. Ce n’est pas par leur puissance.`;

describe('format texte', () => {
  it('relit l’exemple et le réécrit à l’identique', () => {
    const lu = analyser(EXEMPLE);
    expect(lu).toMatchObject({ jour: '2026-12-21', debut: 1307, fin: 1368, secondes: 3660, libre: '' });
    expect(lu.blocs.map(refBloc)).toEqual(['Actes 3:6-7', 'Actes 3:12']);
    expect(lu.blocs[0].points).toHaveLength(2);
    expect(versTexte(rencontre({ blocs: lu.blocs }))).toBe(EXEMPLE);
  });
  it('garde les types, les suites de lignes et tout ce qui n’est pas reconnu', () => {
    const t = 'RDQD, 01/02/2026\nDans le métro\n\nMéditation libre sur la foi.\n\nJean 3:16 « Car Dieu\na tant aimé »\n1. Question : pourquoi ?\nsuite de la question\n2) ★ Obéir : appeler un frère\nUne ligne sans numéro\n\nEncore une pensée';
    const lu = analyser(t);
    expect(lu.jour).toBe('2026-02-01');
    expect(lu.libre).toBe('Dans le métro\n\nMéditation libre sur la foi.');
    expect(lu.blocs[0].cite).toBe('Car Dieu a tant aimé');
    expect(lu.blocs[0].points.map((p) => [p.g, p.cle, p.t])).toEqual([
      ['question', false, 'pourquoi ?\nsuite de la question'], ['obeir', true, 'appeler un frère\nUne ligne sans numéro'], ['point', false, 'Encore une pensée']
    ]);
  });
  it('reconnaît les abréviations, l’anglais et les minutes ; un texte sans repère reste entier', () => {
    expect(analyser('1 Co 13:4-7\n1. patience').blocs.map(refBloc)).toEqual(['1 Corinthiens 13:4-7']);
    expect(analyser('Acts 3:6\n1. x').blocs[0]).toMatchObject({ l: 43, nom: 'Acts' });
    expect(analyser('RDQD 3/4/26 (45 min)\nPsaume 23\n1. Le berger').secondes).toBe(2700);
    expect(analyser('Juste une pensée\nsur deux lignes').libre).toBe('Juste une pensée\nsur deux lignes');
  });
  it('écrit les durées', () => { expect([duree(2700), duree(3600), duree(3660)]).toEqual(['45 min', '1h00', '1h01']); });
});

describe('points ancrés aux versets', () => {
  const versets = Array.from({ length: 26 }, (_, i) => `v${i + 1}`);
  it('s’étend sans chevaucher et recompose la citation', () => {
    const blocs = [bloc(6, 6), bloc(8, 8)];
    expect(peutEtendre(blocs, blocs[0])).toEqual({ avant: true, apres: true, reduire: false });
    const e = fixerPlage(blocs, blocs[0].id, 6, 7, versets);
    expect([refBloc(e[0]), e[0].cite]).toEqual(['Actes 3:6-7', 'v6 v7']);
    expect(peutEtendre(e, e[0]).apres).toBe(false);
  });
  it('ajoute les points non vides, retire les passages vides, résume les références', () => {
    let blocs = ajouterPoint([bloc(6, 7), bloc(12, 12)], 'b43.3.6', '  Lève-toi  ', 'point', 'x');
    blocs = ajouterPoint(blocs, 'b43.3.6', '   ', 'point', 'y');
    blocs = nettoyerBlocs(blocs);
    expect(blocs).toHaveLength(1);
    expect(blocs[0].points.map((p) => p.t)).toEqual(['Lève-toi']);
    expect(titreRefs([bloc(6, 7), bloc(12, 16), bloc(1, 2, [], 1, 42)])).toBe('Actes 3:6-16 · Jean 1:1-2');
  });
});

describe('là où j’en suis', () => {
  const actes: Projet = { id: 'p', genre: 'livre', nom: 'Actes', livre: 43, rythme: 1, cree: '2026-12-01', suspendu: false };
  it('passe au verset, au chapitre puis au livre suivant', () => {
    expect(apres(bloc(6, 16))).toEqual({ l: 43, c: 3, v: 17 });
    expect(apres(bloc(26, 26))).toEqual({ l: 43, c: 4, v: 1 });
    expect(apres({ l: 43, c: 28, a: 31, nb: 31 })).toEqual({ l: 44, c: 1, v: 1 });
    expect(repriseDe([], { l: 43, c: 3, v: 1 })).toEqual({ l: 43, c: 3, v: 1 });
    expect(repriseDe([bloc(16, 16)], { l: 43, c: 4, v: 1 })).toEqual({ l: 43, c: 4, v: 1 });
  });
  it('suit le projet, sinon la dernière rencontre, sinon Jean 1', () => {
    expect(proposer([], []).lieu).toEqual({ l: 42, c: 1, v: 1 });
    const r = rencontre({ blocs: [bloc(6, 16)], reprise: { l: 43, c: 3, v: 17 } });
    expect(proposer([r], []).lieu).toEqual({ l: 43, c: 3, v: 17 });
    const psaume = rencontre({ id: 'r2', jour: '2026-12-22', blocs: [bloc(1, 2, [], 23, 18)], reprise: { l: 18, c: 23, v: 3 } });
    expect(proposer([r, psaume], [actes])).toMatchObject({ lieu: { l: 43, c: 3, v: 17 }, projet: { id: 'p' } });
    const a = avancee(actes, [r, psaume], '2026-12-22');
    expect(a).toMatchObject({ faits: 0, total: 28, position: { l: 43, c: 3, v: 17 } });
    expect(a.fin).toBe('2027-01-27');
  });
  it('cherche sans accents, compte le temps et retient une heure de fin plausible', () => {
    const r = rencontre({ blocs: [bloc(6, 7, ['La guérison imposée'])] });
    expect(chercher([r], 'guerison actes')).toHaveLength(1);
    expect(chercher([r], 'grâce')).toHaveLength(0);
    expect(chrono(3723)).toBe('1:02:03');
    expect(finRetenue(0, 3600_000)).toEqual({ fin: 3600_000, oubliee: false });
    expect(finRetenue(1000, 20 * 3600_000)).toEqual({ fin: 1000, oubliee: true });
  });
});

describe('de la rencontre au rapport', () => {
  let projet = '';
  beforeEach(async () => {
    enCours.poser(null);
    await magasin.fermer(); await magasin.ouvrir(nouvelId());
    projet = nouvelId();
    magasin.ecrire('points_rapport', { id: nouvelId(), code: 'DDEWG', libelle: 'RDQD', projet_id: projet, mesures: [], ordre: 0, actif: true });
  });
  const valeurs = (cle: string) => magasin.lignes.saisie_valeurs.filter((v) => v.cle === cle).map((v) => Number(v.valeur_num));

  it('« Amen » note le temps, la fois, la page et le pas d’obéissance, sans perdre le texte en cours', () => {
    enCours.demarrer({ lieu: { l: 43, c: 3, v: 1 } });
    const b = enCours.b!;
    enCours.changer({ blocs: [bloc(6, 7)], saisie: { bloc: 'b43.3.6', texte: 'Pas encore validé', genre: 'point' }, pas: 'Appeler un frère' });
    const fin = enCours.terminer(b.debut + 61 * 60_000)!;
    expect(enCours.b).toBeNull();
    expect(fin.rencontre.blocs[0].points[0].t).toBe('Pas encore validé');
    expect(fin.rencontre.reprise).toEqual({ l: 43, c: 3, v: 8 });
    expect(valeurs('temps')).toEqual([3660]);
    expect(valeurs('fois')).toEqual([1]);
    expect(rencontres()).toHaveLength(1);
    expect(obeissancesDuJour(aujourdhui()).map((o) => o.texte)).toContain('Appeler un frère');
    // La rencontre est une page du cahier « RDQD » de Luther Life, avec ses passages et ses heures.
    expect(livreRdqd()?.titre).toBe('RDQD');
    expect(pagesRdqd()).toHaveLength(1);
    expect(pagesRdqd()[0].id).toBe(fin.rencontre.note);
    expect(pagesRdqd()[0].texte).toContain('Pas encore validé');

    corrigerHeures(fin.rencontre, 1300, 1330);
    expect(tempsParJour('DDEWG').get(fin.rencontre.jour)).toBe(1800);
    supprimer(fin.rencontre);
    expect(pagesRdqd()).toHaveLength(0);
    expect(rencontres()).toHaveLength(0);
    expect(magasin.lignes.saisies.filter((s) => s.projet_id === projet)).toHaveLength(0);
  });
  it('ne compte pas les heures d’une rencontre laissée ouverte', () => {
    enCours.demarrer({ lieu: { l: 43, c: 3, v: 1 } });
    const t = Date.now();
    enCours.poser({ ...enCours.b!, debut: t - 21 * 3600_000, activite: t - 20 * 3600_000, saisie: { bloc: 'b43.3.6', texte: 'En cours', genre: 'point' }, blocs: [bloc(6, 6)] });
    const fin = enCours.terminer(t)!;
    expect(fin.oubliee).toBe(true);
    expect(fin.rencontre.secondes).toBe(3600);
    expect(fin.rencontre.blocs[0].points[0].t).toBe('En cours');
  });
  it('range une méditation collée, avec ou sans son temps', () => {
    importer(analyser(EXEMPLE), false);
    expect(valeurs('temps')).toEqual([]);
    importer(analyser(EXEMPLE), true);
    expect(tempsParJour('DDEWG').get('2026-12-21')).toBe(3660);
    expect(rencontres()).toHaveLength(2);
  });
});
