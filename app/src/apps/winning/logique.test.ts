import { describe, expect, it } from 'vitest';
import { aAfficherAujourdhui, aVoirCetteSemaine, avancement, bilan, heureLisible, initiale, nomDuJour, normaliserLien, parEcheance, type Personne, type Semence } from './logique.ts';
import { DECES_PROJETES, anneeDeProjection, decesDepuisMinuit, decesParJour, enMilliers, pointsDuJour } from './morts.ts';
import { orbite, semis, spirale } from './dessins.ts';
import { codeQR } from './qr.ts';
import { OUVERTURE, REPONSES, chercher, etapesDe, reponseParId } from './contenu/reponses.ts';
import { PONT } from './contenu/pont.ts';
import { SCENARIOS } from './contenu/scenarios.ts';

const AUJ = '2026-12-22';
const P = (prenom: string, jour: string | null, heure: string | null = null) => ({ id: prenom, v: { prenom, faites: [], suite: jour === null && !heure ? null : { texte: 'Revoir', jour, heure } } as Personne });
const S = (etape: Semence['etape'], projet: string | null = null, jour = AUJ): Semence => ({ jour, etape, projet, minutes: 0, don: null, saisies: [] });

describe('estimation des décès', () => {
  it('suit la projection 2026 : environ 174 000 par jour, 2 par seconde', () => {
    expect(DECES_PROJETES[2026]).toBe(63_637_314);
    expect(Math.round(decesParJour(2026))).toBe(174_349);
    expect(decesDepuisMinuit(2026, 0)).toBe(0);
    expect(decesDepuisMinuit(2026, 86_400)).toBe(174_348);
    expect(decesDepuisMinuit(2026, 43_200)).toBe(87_174);
  });
  it('prend la projection de l’année, sinon la plus proche', () => {
    expect([2025, 2026, 2027, 2031].map(anneeDeProjection)).toEqual([2026, 2026, 2027, 2027]);
  });
  it('dessine un point pour mille personnes, avec un seul « ici »', () => {
    const p = pointsDuJour(2026, 103_158);
    expect(p).toHaveLength(174);
    expect(p.filter((x) => x.etat === 'plein')).toHaveLength(103);
    expect(p.filter((x) => x.etat === 'ici')).toHaveLength(1);
    expect(Math.max(...p.map((x) => x.x))).toBeLessThanOrEqual(387);
    expect(pointsDuJour(2026, 174_349).filter((x) => x.etat === 'ici')).toHaveLength(1);
  });
  it('sépare les milliers', () => expect(enMilliers(103158)).toBe('103\u202f158'));
});

describe('personnes, conversations, projets', () => {
  it('nomme les jours', () => {
    expect(['2026-12-22', '2026-12-23', '2026-12-24', '2026-12-21'].map((j) => nomDuJour(j, AUJ))).toEqual(['Aujourd’hui', 'Demain', 'Jeudi', 'Hier']);
    expect(nomDuJour('2027-01-12', AUJ)).toMatch(/^12 janv/);
    expect([heureLisible('17:00'), heureLisible('09:30')]).toEqual(['17 h', '9 h 30']);
  });
  it('cercle ce qui est à voir sous sept jours, même en retard', () => {
    expect(['2026-12-20', '2026-12-28', '2026-12-29'].map((j) => aVoirCetteSemaine(P('a', j).v, AUJ))).toEqual([true, true, false]);
    expect(aVoirCetteSemaine(P('a', null).v, AUJ)).toBe(false);
  });
  it('trie par échéance et montre ce qui est dû, sinon le prochain', () => {
    const l = [P('Zed', null), P('b', '2026-12-30'), P('c', AUJ, '17:00'), P('d', '2026-12-20')];
    expect(parEcheance(l).map((p) => p.id)).toEqual(['d', 'c', 'b', 'Zed']);
    expect(aAfficherAujourdhui(l, AUJ).map((p) => p.id)).toEqual(['d', 'c']);
    expect(aAfficherAujourdhui([l[0], l[1]], AUJ).map((p) => p.id)).toEqual(['b']);
    expect(aAfficherAujourdhui([l[0]], AUJ)).toEqual([]);
  });
  it('compte graines, conversations et décisions', () => {
    expect(bilan([S('seme'), S('reflechit'), S('revoir'), S('cru')])).toEqual({ graines: 4, conversations: 3, decisions: 1 });
  });
  it('avance un projet en conversations ou en jours', () => {
    const s = [S('seme', 'x'), S('seme', 'x'), S('cru', 'x', '2026-12-17'), S('seme', 'y')];
    expect(avancement('x', { nom: '', objectif: 6, unite: 'conversations' }, s)).toMatchObject({ fait: 3, pourcent: 50, texte: '3 conversations sur 6' });
    expect(avancement('x', { nom: '', objectif: 12, unite: 'jours' }, s)).toMatchObject({ fait: 2, texte: '2 jours sur 12' });
    expect(avancement('y', { nom: '', objectif: 1, unite: 'conversations' }, [...s, S('seme', 'y')]).pourcent).toBe(100);
  });
  it('complète les liens sans toucher aux adresses écrites', () => {
    expect(normaliserLien(' exemple.org/video ')).toBe('https://exemple.org/video');
    expect(normaliserLien('https://a.ca')).toBe('https://a.ca');
    expect(normaliserLien('12 rue des Lilas, dimanche 10 h')).toBe('12 rue des Lilas, dimanche 10 h');
    expect(initiale(' élie')).toBe('É');
  });
  it('place les dessins dans leur cadre', () => {
    expect(orbite(20)).toHaveLength(8);
    for (const n of [1, 90, 1000]) for (const g of spirale(n)) { expect(g.x).toBeGreaterThan(0); expect(g.x).toBeLessThan(392); expect(g.y).toBeGreaterThan(0); expect(g.y).toBeLessThan(348); }
    expect(semis(0, 100)).toHaveLength(30);
  });
});

describe('code à scanner', () => {
  // Grilles vérifiées au lecteur (OpenCV) le 2026-12-22, versions 1 à 10.
  const empreinte = (g: boolean[][]) => g.flat().reduce((h, c) => (h * 31 + (c ? 1 : 2)) >>> 0, 7);
  it('a la bonne taille et ses trois repères', () => {
    const g = codeQR('a')!;
    expect(g).toHaveLength(21);
    for (const [x, y] of [[0, 0], [14, 0], [0, 14]]) expect([g[y][x], g[y + 1][x + 1], g[y + 3][x + 3], g[y + 6][x + 6]]).toEqual([true, false, true, true]);
    expect(codeQR('x'.repeat(213))).toHaveLength(57);
  });
  it('reste identique à la grille vérifiée', () => {
    expect(empreinte(codeQR('https://www.biblegateway.com/passage/?search=Jean+1&version=LSG')!)).toMatchSnapshot();
  });
  it('refuse le vide et le trop long', () => {
    expect(codeQR('')).toBeNull();
    expect(codeQR('x'.repeat(214))).toBeNull();
  });
});

describe('contenu intégré', () => {
  it('donne à chaque objection un chemin complet en cinq temps', () => {
    expect(REPONSES.length).toBeGreaterThanOrEqual(12);
    expect(new Set(REPONSES.map((r) => r.id)).size).toBe(REPONSES.length);
    expect(REPONSES.filter((r) => r.bulle)).toHaveLength(6);
    for (const r of REPONSES) {
      const e = etapesDe(r);
      expect(e.map((x) => x.nom)).toEqual(['Écouter', 'Demander', 'L’image', 'Le verset', 'La bonne nouvelle']);
      for (const x of e) expect(x.dire.length).toBeGreaterThan(8);
    }
    expect(reponseParId(OUVERTURE)).toBeDefined();
  });
  it('trouve par un mot, une objection ou un verset, sans accents', () => {
    expect(chercher('souffrance')[0].id).toBe('pourquoi-le-mal');
    expect(chercher('athee')[0].id).toBe('dieu-n-existe-pas');
    expect(chercher('romains 3:23')[0].id).toBe('quelqu-un-de-bien');
    expect(chercher('zzzz')).toEqual([]);
    expect(chercher('  ')).toHaveLength(REPONSES.length);
  });
  it('a un pont en cinq temps et cinq situations à trois répliques', () => {
    expect(PONT).toHaveLength(5);
    expect(SCENARIOS).toHaveLength(5);
    for (const s of SCENARIOS) { expect(s.choix).toHaveLength(3); expect(s.choix[s.bon]).toBeDefined(); }
  });
});
