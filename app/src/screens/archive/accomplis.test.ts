import { describe, expect, it } from 'vitest';
import type { Projet, Rubrique, SousProjetLigne } from '@core/lignes.ts';
import { ajouterJours } from '@core/dates.ts';
import { accomplis, filtrerAccomplis, joursPris, nonEnvoyes, serieEnvoyes, statsAccomplis } from './accomplis.ts';

const sp = (id: string, nom: string, projet: string, debut: string, fin: string, bilan: string | null = null) => ({ id, nom, projet_id: projet, debut, fin, termine_le: fin, statut: 'termine', bilan, updated_at: fin }) as unknown as SousProjetLigne;
const projets = [{ id: 'p1', nom: 'Bible', rubrique_id: 'r1' }, { id: 'p2', nom: 'Prière', rubrique_id: 'r2' }] as unknown as Projet[];
const rubriques = [{ id: 'r1', nom: 'Relation avec Dieu', couleur: '#8E7CFF' }, { id: 'r2', nom: 'Service', couleur: '#2fa' }] as unknown as Rubrique[];
const liste = accomplis({ sous_projets: [sp('a', 'Lire le Nouveau Testament', 'p1', '2026-10-01', '2026-11-06', 'Une joie profonde'), sp('b', '3 heures par jour', 'p2', '2026-11-01', '2026-11-06'), sp('c', 'Dix chapitres', 'p1', '2026-11-04', '2026-11-04')], projets, rubriques });

describe('archive : accomplis', () => {
  it('recherche sans accent, dans le nom, le projet, la rubrique et le bilan', () => {
    expect(filtrerAccomplis(liste, { q: 'nouveau testament' })).toHaveLength(1);
    expect(filtrerAccomplis(liste, { q: 'priere' })).toHaveLength(1); // projet « Prière »
    expect(filtrerAccomplis(liste, { q: 'joie' })).toHaveLength(1); // bilan
    expect(filtrerAccomplis(liste, { q: 'relation dieu' })).toHaveLength(2); // rubrique
  });
  it('filtre par rubrique et tri', () => {
    expect(filtrerAccomplis(liste, { rubriqueId: 'r2' }).map((a) => a.sp.id)).toEqual(['b']);
    expect(filtrerAccomplis(liste, { recent: false })[0].sp.id).toBe('c'); // le plus ancien d'abord
  });
  it('durée prise et statistiques', () => {
    expect(joursPris(liste.find((a) => a.sp.id === 'a')!)).toBe(36);
    const s = statsAccomplis(liste);
    expect(s.total).toBe(3); expect(s.rubriques).toBe(2); expect(s.plusLong?.sp.id).toBe('a'); expect(s.parRubrique[0].n).toBe(2);
  });
});

describe('archive : rapports envoyés', () => {
  const env = new Set(['2026-11-04', '2026-11-05', '2026-11-06']);
  const veille = (j: string) => ajouterJours(j, -1);
  it('série en cours, qui ne casse pas tant que le dernier jour n’est pas fini', () => {
    expect(serieEnvoyes(env, '2026-11-06', '2026-11-01', veille)).toBe(3);
    expect(serieEnvoyes(env, '2026-11-07', '2026-11-01', veille)).toBe(3); // aujourd'hui pas encore envoyé
    expect(serieEnvoyes(env, '2026-11-08', '2026-11-01', veille)).toBe(0); // un jour manqué casse la série
  });
  it('rapports manquants', () => {
    expect(nonEnvoyes(env, '2026-11-07', '2026-11-01', veille)).toEqual(['2026-11-07', '2026-11-03', '2026-11-02', '2026-11-01']);
  });
});
