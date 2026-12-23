import { describe, expect, it } from 'vitest';
import { LIVRES } from '@core/bible.ts';
import { sentier, surArc } from './geometrie.ts';
import { avancement, duChamp, enChamp, heuresDe, moments, prie, prochainMoment } from './journee.ts';
import { completer, detailForme, nomForme, type Jeune, type Mot, type Projet } from './modele.ts';
import { extraire, PASSAGES } from './passages.ts';
import { chercher, reponses, textePartage } from './textes.ts';
import { versetDu } from './versets.ts';

const TEXTES = import.meta.glob<string[][]>('../../../public/bible/{darby,martin}/*.json', { eager: true, import: 'default' });
const jeune = (jour: string, extra: Partial<Jeune> = {}): Jeune => ({ id: jour, jour, etape: 'Demander', rompu: null, prieres: [], ...extra });
/** Une fiche telle que la première version les écrivait. */
const ancienne = { id: 'a', intention: 'La paix', forme: '18h', avec: '', creeLe: '2026-12-01', jeunes: [jeune('2026-12-22')], exauce: null } as Projet;

describe('la journée', () => {
  it('propose les moments de chaque forme', () => {
    expect(moments({}, 'repas').map((m) => m.minutes)).toEqual([720]);
    expect(moments({}, '18h').map((m) => m.nom)).toEqual(['prière du matin', 'prière de midi', 'prière pour rompre']);
    expect(moments({}, 'autre').map((m) => m.minutes)).toEqual([420, 720, 1200]);
    expect(prochainMoment(moments({}, '18h'), 640)?.minutes).toBe(720);
    expect(prochainMoment(moments({}, '18h'), 1100)).toBeNull();
  });
  it('prend les heures choisies, rangées, sans doublon, 4 au plus', () => {
    expect(heuresDe({ heures: [1200, 390, 390, 9999, 600, 700, 800] }, '18h')).toEqual([390, 600, 700, 800]);
    expect(heuresDe({ heures: [] }, '15h')).toEqual([360, 720, 900]);
    expect(enChamp(390)).toBe('06:30');
    expect(duChamp('06:30')).toBe(390);
    expect(duChamp('')).toBeNull();
    expect(duChamp('25:00')).toBeNull();
  });
  it('avance sur l’arc', () => {
    expect(avancement('18h', 12 * 60)).toBe(0.5);
    expect(avancement('18h', 0)).toBe(0);
    expect(avancement('18h', 23 * 60)).toBe(1);
  });
  it('une prière ne coche que le moment le plus proche', () => {
    const l = moments({ heures: [720, 780] }, '18h');
    const j = jeune('2026-12-22', { prieres: [730] });
    expect(l.map((m) => prie(j, m, l))).toEqual([true, false]);
    const d = moments({}, '18h');
    expect(prie(jeune('2026-12-22', { prieres: [400] }), d[0], d)).toBe(true);
    expect(prie(jeune('2026-12-22', { prieres: [400] }), d[1], d)).toBe(false);
  });
});

describe('les fiches d’avant', () => {
  it('se chargent sans les nouveaux champs', () => {
    const p = completer(ancienne);
    expect(p).toMatchObject({ intention: 'La paix', forme: '18h', quoi: '', demandes: [] });
    expect(p.jeunes[0]).toEqual(jeune('2026-12-22'));
    expect(nomForme(p)).toBe('Jusqu’à 18 h');
  });
  it('supportent une fiche incomplète', () => {
    const p = completer({ id: 'x', forme: 'inconnue', jeunes: [{ id: 'j', jour: '2026-12-22' }] } as unknown as Projet);
    expect(p).toMatchObject({ forme: '15h', intention: '', exauce: null });
    expect(p.jeunes[0]).toMatchObject({ rompu: null, prieres: [] });
  });
  it('nomment un jeûne d’autre chose', () => {
    const p = { ...ancienne, forme: 'autre' as const, quoi: 'Les écrans' };
    expect(nomForme(p)).toBe('Sans les écrans');
    expect(detailForme(p)).toBe('sans les écrans, jusqu’au soir');
  });
});

describe('réponses, partage, recherche', () => {
  const p: Projet = {
    ...ancienne, exauce: { jour: '2026-12-10', mot: 'Merci.' },
    demandes: [
      { id: '1', texte: 'Un travail', creeLe: '2026-12-01', reponse: { jour: '2026-12-20', mot: 'Reçu.' } },
      { id: '2', texte: 'La santé de Maman', creeLe: '2026-12-01', reponse: null }
    ],
    jeunes: [jeune('2026-12-22'), jeune('2026-12-29'), jeune('2027-01-05'), jeune('2026-12-15', { rompu: { jour: '2026-12-15', minutes: 900 } })]
  };
  it('liste les réponses, les plus récentes d’abord', () => {
    expect(reponses([p]).map((r) => [r.titre, r.jour, r.entiere])).toEqual([['Un travail', '2026-12-20', false], ['La paix', '2026-12-10', true]]);
  });
  it('propose un texte à partager : jours à venir et demandes ouvertes seulement', () => {
    const t = textePartage(p, '2026-12-22');
    expect(t).toContain('Je jeûne aujourd’hui, puis 2 autres jours.');
    expect(t).toContain('Mon intention : La paix');
    expect(t).toContain('• La santé de Maman');
    expect(t).not.toContain('Un travail');
    expect(textePartage({ ...p, forme: 'autre', quoi: 'Les séries', jeunes: [jeune('2026-12-29')] }, '2026-12-22')).toContain('Je jeûne (sans les séries) mardi 29 décembre.');
  });
  it('cherche sans tenir compte des accents ni des majuscules', () => {
    const mot = (id: string, texte: string, projetId: string | null = null): Mot => ({ id, jour: '2026-12-22', minutes: 0, genre: 'recu', texte, projetId });
    const tous = [mot('1', 'La sérénité revient'), mot('2', 'Demander avant d’agir', 'a')];
    const noms = new Map([['a', 'La paix']]);
    expect(chercher(tous, 'SERENITE', noms).map((m) => m.id)).toEqual(['1']);
    expect(chercher(tous, "d'agir paix", noms).map((m) => m.id)).toEqual(['2']);
    expect(chercher(tous, '  ', noms)).toHaveLength(2);
  });
});

describe('passages', () => {
  it('pointe des versets qui existent dans les textes intégrés (Darby et Martin)', () => {
    for (const p of PASSAGES) {
      expect(p.ref.replace(/^Psaume/, 'Psaumes').startsWith(LIVRES[p.livre].nom), p.ref).toBe(true);
      for (const v of ['darby', 'martin']) {
        const livre = TEXTES[`../../../public/bible/${v}/${p.livre}.json`];
        const versets = extraire(livre, p);
        expect(versets, `${v} ${p.ref}`).toHaveLength(p.a - p.de + 1);
        expect(versets[0].texte).not.toContain('*');
      }
    }
  });
});

describe('dessins et versets', () => {
  it('pose les étapes sur le sentier, de bas en haut, dans le cadre', () => {
    for (const n of [1, 2, 5, 8]) {
      const s = sentier(n);
      expect(s.noeuds).toHaveLength(n);
      for (const [i, p] of s.noeuds.entries()) {
        expect(p.y).toBeLessThan(s.hauteur);
        if (i) expect(p.y).toBeLessThan(s.noeuds[i - 1].y);
      }
    }
  });
  it('dessine l’arc de gauche à droite', () => {
    expect(surArc(0, 100, 100, 50)).toEqual({ x: 50, y: 100 });
    expect(surArc(0.5, 100, 100, 50)).toEqual({ x: 100, y: 50 });
    expect(surArc(1, 100, 100, 50)).toEqual({ x: 150, y: 100 });
  });
  it('change de verset avec le moment', () => {
    expect(versetDu('2026-12-22', 6 * 60).ref).not.toBe(versetDu('2026-12-22', 12 * 60).ref);
  });
});
