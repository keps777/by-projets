// La logique pure d'« Agents IA » : lire une veille collée, préparer NotebookLM, l'état d'un agent, les reprises de Nathan.
import { describe, expect, it } from 'vitest';
import { SUIVIES } from './applis.ts';
import { enTete, estIdee, etatAgent, parSection, lireVeille, messageNathan, reprise, reprises, sourcesNotebook, texteVeille } from './logique.ts';
import type { Edition } from './modele.ts';

const VEILLE = `[Turing · 31 déc. 2026]
## Un nouveau modèle sort
En clair : un modèle plus rapide et moins cher.
Ce que ça implique : tu peux l'utiliser pour tes cours dès demain.
Source : https://exemple.org/modele

2. **Une loi sur l'IA**
**En clair :** des règles pour les entreprises.
qui entrent en vigueur en mars.
Ce que ça implique : rien pour toi tout de suite.
https://exemple.org/loi`;

describe('lire une veille collée', () => {
  it('lit l’en-tête et chaque point avec ses champs', () => {
    expect(enTete(VEILLE)).toBe('Turing');
    const p = lireVeille(VEILLE);
    expect(p).toHaveLength(2);
    expect(p[0]).toEqual({ titre: 'Un nouveau modèle sort', clair: 'un modèle plus rapide et moins cher.', implique: 'tu peux l\'utiliser pour tes cours dès demain.', source: 'https://exemple.org/modele' });
    expect(p[1]).toEqual({ titre: 'Une loi sur l\'IA', clair: 'des règles pour les entreprises. qui entrent en vigueur en mars.', implique: 'rien pour toi tout de suite.', source: 'https://exemple.org/loi' });
  });
  it('un texte libre devient un seul point ; un texte vide, rien', () => {
    expect(lireVeille('Rien de neuf cette semaine, sauf une hausse des loyers.')).toEqual([{ titre: 'La veille', clair: 'Rien de neuf cette semaine, sauf une hausse des loyers.', implique: '', source: '' }]);
    expect(lireVeille('  \n ')).toEqual([]);
    expect(enTete('Agent : Ti-Jean · 2 janv.\n## A')).toBe('Ti-Jean');
  });
});

describe('les sections de la veille', () => {
  it('range les points sous leur « # section »', () => {
    const p = lireVeille('# Propositions de contenu\n## Idée A\nEn clair : a\n## Idée B\n# **Waouh sur les réseaux**\n1. Un usage\nEn clair : c');
    expect(p.map((x) => [x.rubrique, x.titre])).toEqual([['Propositions de contenu', 'Idée A'], ['Propositions de contenu', 'Idée B'], ['Waouh sur les réseaux', 'Un usage']]);
    expect(parSection(p).map((s) => [s.rubrique, s.points.map((x) => x.rang)])).toEqual([['Propositions de contenu', [0, 1]], ['Waouh sur les réseaux', [2]]]);
    expect([estIdee(p[0]), estIdee(p[2])]).toEqual([true, false]);
  });
});

describe('préparer NotebookLM', () => {
  const ed: Edition = { id: 'e', agent: 'ia', jour: '2026-12-31', lue: false, points: lireVeille(VEILLE) };
  it('rassemble les sources sans doublon ni texte', () => {
    expect(sourcesNotebook({ sources: ['https://exemple.org/modele', 'pas une adresse', 'https://a.org/'] }, ed)).toEqual(['https://exemple.org/modele', 'https://a.org/', 'https://exemple.org/loi']);
  });
  it('écrit la veille à coller', () => {
    const t = texteVeille({ nom: 'Turing', theme: 'L’IA' }, ed, '31 déc. 2026');
    expect(t.split('\n')[0]).toBe('Veille de Turing sur l’ia, 31 déc. 2026');
    expect(t).toContain('1. Un nouveau modèle sort\nEn clair : un modèle plus rapide et moins cher.');
    expect(t).toContain('Source : https://exemple.org/loi');
  });
});

describe('état d’un agent', () => {
  it('suit son rythme', () => {
    expect(etatAgent(7, null, '2027-01-10').etat).toBe('jamais');
    expect(etatAgent(7, '2027-01-05', '2027-01-10')).toEqual({ etat: 'a-jour', jours: 5 });
    expect(etatAgent(7, '2027-01-01', '2027-01-10').etat).toBe('attendue');
    expect(etatAgent(3, '2027-01-01', '2027-01-10').etat).toBe('en-retard');
  });
});

describe('les reprises de Nathan', () => {
  const rdqd = SUIVIES.find((s) => s.id === 'rdqd')!, finances = SUIVIES.find((s) => s.id === 'finances')!;
  it('se tait quand l’application a servi à temps, puis monte d’un ton', () => {
    expect(reprise(rdqd, 'RDQD', '2027-01-09', '2027-01-10')).toBeNull();
    expect(reprise(rdqd, 'RDQD', '2027-01-08', '2027-01-10')?.niveau).toBe('rappel');
    expect(reprise(rdqd, 'RDQD', '2027-01-07', '2027-01-10')?.niveau).toBe('reprise');
    const s = reprise(rdqd, 'RDQD', '2027-01-01', '2027-01-10')!;
    expect(s.niveau).toBe('severe');
    expect(s.texte).toContain('9 jours sans RDQD');
    expect(reprise(finances, 'Finances', null, '2027-01-10')?.texte).toContain('Finances n’a encore rien vu de toi');
  });
  it('met la plus grave d’abord et les jamais ouvertes à la fin', () => {
    const l = reprises([
      { app: finances, nom: 'Finances', derniere: null },
      { app: finances, nom: 'Finances bis', derniere: '2026-12-20' },
      { app: rdqd, nom: 'RDQD', derniere: '2027-01-01' }
    ], '2027-01-10');
    expect(l.map((r) => r.nom)).toEqual(['RDQD', 'Finances bis', 'Finances']);
    expect(messageNathan(l.slice(0, 1))).toContain('(Matthieu 6:33)');
    expect(messageNathan([])).toContain('rien à te reprocher');
  });
});

describe('les consignes des agents', () => {
  it('donnent à chaque agent son terrain, la vérification et le format lu par l’application', async () => {
    const { consigneVeille, consigneVideo } = await import('./prompts.ts');
    const { AGENTS } = await import('./modele.ts');
    for (const a of AGENTS) {
      const v = consigneVeille(a);
      expect(v).toContain(`Tu es ${a.nom}`);
      expect(v).toContain(`[${a.nom} · date du jour]`);
      expect(v).toContain('En clair : …');
      expect(consigneVideo(a)).toContain(a.nom);
    }
    const echo = AGENTS.find((a) => a.id === 'wli')!;
    expect(lireVeille(consigneVeille(echo).split('FORMAT EXACT')[1])).not.toBeNull();
    expect(consigneVeille(echo)).toContain('# Nom de la section');
  });
});
