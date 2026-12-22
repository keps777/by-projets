// @ts-expect-error les types de Node ne sont pas installés dans ce projet
import { readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PARCOURS } from './contenu/parcours.ts';
import { toutesLesRefs } from './contenu/refs.ts';
import { lireReference, nettoyerVerset, passage, texteDe } from './versets.ts';

const livre = (n: number) => JSON.parse(readFileSync(new URL(`../../../public/bible/darby/${n}.json`, import.meta.url), 'utf8')) as string[][];

describe('passages cités', () => {
  const attendu = Object.fromEntries(toutesLesRefs().map((ref) => {
    const r = lireReference(ref);
    return [ref, r ? passage(livre(r.livre), r) : null];
  }));
  // Après avoir ajouté une référence : REGENERER_TEXTES=1 npx vitest run src/apps/priere
  if ((globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.REGENERER_TEXTES) writeFileSync(new URL('./textes.json', import.meta.url), JSON.stringify(attendu, null, 1) + '\n');

  it('chaque référence existe et son texte embarqué est celui du fichier Darby', () => {
    for (const [ref, texte] of Object.entries(attendu)) {
      expect(texte, ref).toBeTruthy();
      expect(texteDe(ref), ref).toBe(texte);
    }
  });

  it('aucun passage à trou (certains versets du fichier ont des mots manquants)', () => {
    // Repérage des mots tombés : « comme toi . », « , , ». Les autres trous ont été écartés à la relecture.
    expect(Object.keys(attendu).filter((ref) => / [.,;]|, ?,|\( |qui dans |qui en toi/.test(attendu[ref] ?? ''))).toEqual([]);
  });

  it('lit une référence et nettoie le texte', () => {
    expect(lireReference('1 Thessaloniciens 5:16-18')).toEqual({ livre: 51, chapitre: 5, debut: 16, fin: 18 });
    expect(lireReference('Inconnu 1:1')).toBeNull();
    expect(nettoyerVerset('*Et l’ Éternel, ✶Dieu')).toBe('Et l’Éternel, Dieu');
  });

  it('les identifiants sont uniques dans chaque mouvement, et l’action de grâce a six mouvements', () => {
    expect(PARCOURS[0].mouvements.map((m) => m.nom)).toEqual(['Qui Il est', 'La croix', 'Aujourd’hui', 'Des personnes', 'Ce qui pèse', 'D’avance']);
    for (const p of PARCOURS) for (const m of p.mouvements) expect(new Set(m.invitations.map((i) => i.id)).size).toBe(m.invitations.length);
  });
});
