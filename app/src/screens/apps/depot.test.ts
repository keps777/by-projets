import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { estDeLivre } from '../../data/actions/livres.ts';
import { liens as liensDesPortails } from '../../apps/portails/depot.ts';
import { THEMES } from './defauts.ts';
import * as d from './depot.ts';

beforeEach(async () => {
  await magasin.fermer();
  await magasin.ouvrir(nouvelId());
});

const groupe = (id: string) => d.contenu().find((g) => g.theme.id === id)!;
const noms = (id: string) => groupe(id).liens.map((l) => l.nom);

describe('liens', () => {
  it('ajoute, renomme, masque, déplace et supprime, sans toucher aux portails', () => {
    const avant = liensDesPortails().length;
    const id = d.enregistrerLien({ theme: 'creer', nom: ' Figma ', url: 'figma.com' })!;
    expect(d.lien(id)).toMatchObject({ nom: 'Figma', url: 'https://figma.com/', theme: 'creer' });
    d.enregistrerLien({ id: 'a-claude', theme: 'creer', nom: 'Mon Claude', url: 'https://claude.ai/' });
    expect(noms('creer')).toContain('Mon Claude');
    expect(noms('ia')).not.toContain('Claude');
    d.masquerLien(id, true);
    d.enregistrerLien({ id, theme: 'creer', nom: 'Dessin', url: 'https://figma.com/' });
    expect(d.lien(id)).toMatchObject({ nom: 'Dessin', masque: true });
    d.deplacerLien(id, -1);
    expect(noms('creer').indexOf('Dessin')).toBe(noms('creer').length - 2);
    d.supprimerLien(id);
    d.supprimerLien('a-chatgpt');
    expect(d.lien(id)).toBeUndefined();
    expect(noms('ia')).not.toContain('ChatGPT');
    expect(liensDesPortails()).toHaveLength(avant);
    expect(magasin.lignes.notes.every((n) => n.source_label!.startsWith(d.P) && estDeLivre(n))).toBe(true);
    expect(d.supprimes()).toEqual(['ChatGPT']);
    d.remettre();
    expect(noms('ia')).toContain('ChatGPT');
    expect(noms('creer')).toContain('Mon Claude');
  });
  it('refuse un nom vide, un thème inconnu ou une adresse dangereuse', () => {
    expect(d.enregistrerLien({ theme: 'ia', nom: ' ', url: 'https://exemple.com' })).toBeNull();
    expect(d.enregistrerLien({ theme: 'nulle-part', nom: 'x', url: 'https://exemple.com' })).toBeNull();
    expect(d.enregistrerLien({ theme: 'ia', nom: 'x', url: 'javascript:alert(1)' })).toBeNull();
    expect(d.enregistrerTheme({ nom: '  ' })).toBeNull();
    expect(magasin.lignes.notes).toHaveLength(0);
  });
});

describe('thèmes', () => {
  it('crée, renomme, déplace, masque et supprime avec ses applis', () => {
    const t = d.enregistrerTheme({ nom: 'Études' })!;
    const l = d.enregistrerLien({ theme: t, nom: 'Portail', url: 'https://exemple.com' })!;
    d.enregistrerTheme({ id: t, nom: 'Cours' });
    d.deplacerTheme(t, -1);
    expect(d.contenu().map((g) => g.theme.nom).slice(-2)).toEqual(['Cours', 'Ma suite']);
    d.masquerTheme('ia', true);
    d.enregistrerTheme({ id: 'ia', nom: 'Intelligences' });
    expect(groupe('ia').theme).toMatchObject({ nom: 'Intelligences', masque: true });
    d.supprimerTheme(t);
    expect(groupe(t)).toBeUndefined();
    expect(d.lien(l)).toBeUndefined();
    d.supprimerTheme('ia');
    expect(d.contenu()).toHaveLength(THEMES.length - 1);
    d.remettre();
    expect(d.contenu()).toHaveLength(THEMES.length);
    expect(noms('ia')).toContain('Claude');
    expect(d.lien(l)).toBeUndefined();
  });
});
