// Les magasins : surlignages communs avec /bible, journal de lecture, temps au point BR, méditations RDQD.
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { chronos } from '../../data/chronos.svelte.ts';
import { surligner, surlignagesDe } from '../../data/actions/bible.ts';
import { estDeLivre } from '../../data/actions/livres.ts';
import { BASE_FICHES, toutesLesNotes } from '../../data/actions/notes.ts';
import { tempsParJour } from '../commun/donnees.ts';
import { aujourdhui } from '../../data/temps.svelte.ts';
import { compteAilleurs, ecrireTemps } from './chrono.svelte.ts';
import { lectures, noterAvant, noterLu, retirer } from './journal.ts';
import { etatDe, etats, instantane, marqueDe, nommerCouleur, noterRefs, nomCouleur, recolorer, surlignerMots, surlignerRefs } from './surlignages.ts';
import { medites, versionDuBloc } from './noyau/medites.ts';
import { passages } from './noyau/liste.ts';
import { battement, INACTIF_MS } from './noyau/temps.ts';
import type { Rencontre } from '../rdqd/modele.ts';

const stock = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => stock.get(k) ?? null, setItem: (k: string, v: string) => stock.set(k, v), removeItem: (k: string) => stock.delete(k) });
beforeEach(async () => { stock.clear(); await magasin.fermer(); await magasin.ouvrir(nouvelId()); });
const br = () => { const projet = nouvelId(); magasin.ecrire('points_rapport', { id: nouvelId(), code: 'BR', libelle: 'Lecture de la Bible', projet_id: projet, mesures: [], ordre: 0, actif: true }); return projet; };

describe('surlignages partagés avec /bible', () => {
  it('lit ceux de /bible et /bible lit les siens, sans rien perdre', () => {
    surligner(42, 3, [16], 'vert');
    expect(etatDe(42, 3).versets).toEqual({ 16: 'vert' });
    noterRefs(42, [[3, 16]], 'Dieu a aimé');
    surlignerMots(42, { version: 'darby', c: 3, v: 17, d: 0, f: 3, k: 'rose' }, 'Car Dieu n’a pas envoyé');
    surlignerRefs(42, [[3, 18]], 'bleu');
    expect(surlignagesDe(42, 3)[18]).toBe('bleu');
    // L'ancien écran écrit : les mots et les notes restent.
    surligner(42, 3, [16, 18], null);
    expect(etatDe(42, 3).notes[16]).toBe('Dieu a aimé');
    expect(etatDe(42, 3).mots[0].t).toBe('Car');
    expect(toutesLesNotes()).toHaveLength(1);
  });

  it('une seule note par chapitre, cachée du Carnet, sans numéro du Carnet', () => {
    surlignerRefs(0, [[1, 1], [1, 2]], 'jaune');
    surlignerRefs(0, [[1, 3]], 'vert');
    const n = toutesLesNotes();
    expect(n).toHaveLength(1);
    expect(n[0].numero).toBeGreaterThan(BASE_FICHES);
    expect(estDeLivre(n[0])).toBe(true);
    surlignerRefs(0, [[1, 1], [1, 2], [1, 3]], null);
    expect(toutesLesNotes()).toHaveLength(0);
  });

  it('suit le verset d’une version à l’autre et se défait', () => {
    const defaire = instantane(18, [[51, 12]]);
    // Psaume 51:10 en Segond = 51:12 en Darby.
    surlignerRefs(18, [[51, 12]], 'jaune');
    expect(marqueDe(etats(), 18, 'lsg', 51, 10).k).toBe('jaune');
    expect(marqueDe(etats(), 18, 'darby', 51, 12).k).toBe('jaune');
    defaire();
    expect(marqueDe(etats(), 18, 'lsg', 51, 10).k).toBeNull();
  });

  it('change la couleur d’un passage de la liste sans toucher aux mots', () => {
    surlignerRefs(42, [[3, 16]], 'jaune');
    surlignerMots(42, { version: 'lsg', c: 3, v: 16, d: 0, f: 3, k: 'rose' }, 'Car Dieu');
    const [verset] = passages(etats()).filter((p) => !p.mot);
    recolorer(verset, 'violet');
    expect(etatDe(42, 3).versets[16]).toBe('violet');
    recolorer(verset, null);
    expect(etatDe(42, 3).versets).toEqual({});
    expect(etatDe(42, 3).mots).toHaveLength(1);
  });

  it('les couleurs n’ont pas de nom au départ', () => {
    expect(nomCouleur('jaune')).toBe('Jaune');
    nommerCouleur('jaune', 'Promesses');
    expect(nomCouleur('jaune')).toBe('Promesses');
  });
});

describe('journal de lecture', () => {
  it('note, note d’un coup, retire une lecture à la fois', () => {
    noterLu(42, 3, 'lsg');
    noterAvant([[42, 1], [42, 2], [42, 3], [99, 1]]);
    expect(lectures()).toHaveLength(2);
    expect(retirer([[42, 3]])).toBe(1);
    expect(lectures().flatMap((e) => e.ch)).toHaveLength(3);
    expect(retirer([[42, 1], [42, 2], [42, 3]])).toBe(3);
    expect(lectures()).toEqual([]);
  });
});

describe('temps au point BR', () => {
  it('prolonge la même saisie, puis en ouvre une autre après une pause', () => {
    br();
    const t0 = Date.now();
    expect(ecrireTemps(60, t0)).toBe(true);
    ecrireTemps(30, t0 + 60_000);
    expect(magasin.lignes.saisies).toHaveLength(1);
    ecrireTemps(10, t0 + 3_600_000);
    expect(magasin.lignes.saisies).toHaveLength(2);
    expect(tempsParJour('BR').get(aujourdhui())).toBe(100);
  });
  it('sans point BR, rien n’est écrit', () => {
    expect(ecrireTemps(60)).toBe(false);
    expect(magasin.lignes.saisies).toHaveLength(0);
  });
  it('ne compte pas quand le chrono BR tourne', () => {
    br();
    expect(compteAilleurs()).toBeNull();
    const point = magasin.lignes.points_rapport[0].id;
    chronos.demarrer(point);
    expect(compteAilleurs()).toContain('chrono BR');
    chronos.oublier(point);
  });
  it('ne compte que quand on lit', () => {
    const r = { visible: true, activite: 1000, ailleurs: false };
    expect(battement(1000, 6000, r)).toBe(5000);
    expect(battement(1000, 6000, { ...r, visible: false })).toBe(0);
    expect(battement(1000, 6000, { ...r, ailleurs: true })).toBe(0);
    expect(battement(1000, 1001 + INACTIF_MS, r)).toBe(0);
    expect(battement(1000, 120_000, r)).toBe(15_000);
  });
});

describe('méditations RDQD', () => {
  const rencontre = (id: string, jour: string, bloc: Partial<Rencontre['blocs'][number]>): Rencontre => ({
    id, jour, debut: null, fin: null, secondes: 0, libre: '', priere: '', pas: '', pasJour: null, obeissance: null, projet: null, saisie: null, reprise: null, source: 'app',
    blocs: [{ id: 'b', l: 42, c: 3, de: 16, a: 17, cite: '', nb: 36, points: [], ...bloc }]
  });
  it('marque les versets, la méditation la plus récente d’abord', () => {
    const m = medites(42, [rencontre('a', '2026-12-01', {}), rencontre('b', '2026-12-20', { de: 16, a: 16 })]);
    expect(m.get('3.16')).toEqual(['b', 'a']);
    expect(m.get('3.17')).toEqual(['a']);
    expect(m.get('3.18')).toBeUndefined();
  });
  it('reconnaît la numérotation à la citation', () => {
    const lsg = Array.from({ length: 51 }, () => [] as string[]); lsg[50] = Array.from({ length: 19 }, (_, i) => `s${i + 1}`);
    const darby = Array.from({ length: 51 }, () => [] as string[]); darby[50] = Array.from({ length: 21 }, (_, i) => `d${i + 1}`);
    const bloc = { l: 18, c: 51, de: 10, a: 10, cite: 's10' };
    expect(versionDuBloc(bloc, { lsg, darby })).toBe('lsg');
    expect([...medites(18, [rencontre('a', '2026-12-01', { ...bloc })], { lsg, darby }).keys()]).toEqual(['51.12']);
  });
});
