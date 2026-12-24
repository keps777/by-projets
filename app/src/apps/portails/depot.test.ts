import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import * as d from './depot.ts';

beforeEach(async () => {
  await magasin.fermer();
  await magasin.ouvrir(nouvelId());
});

const noms = (portail: string) => d.liens().filter((l) => l.portail === portail).map((l) => l.nom);

describe('liens', () => {
  it('ajoute, renomme, déplace, supprime et remet les outils d’origine', () => {
    const id = d.enregistrerLien({ portail: 'demander', nom: ' Perplexity ', url: 'perplexity.ai' })!;
    expect(d.lien(id)).toMatchObject({ nom: 'Perplexity', url: 'https://perplexity.ai/' });
    d.enregistrerLien({ id, portail: 'creer', nom: 'Perplexity', url: 'https://perplexity.ai' });
    expect(noms('creer')).toContain('Perplexity');
    d.enregistrerLien({ id: 'd-claude', portail: 'demander', nom: 'Mon Claude', url: 'https://claude.ai/' });
    d.supprimerLien('d-grok');
    d.supprimerLien(id);
    expect(noms('demander')).toEqual(['Mon Claude', 'ChatGPT', 'Gemini', 'NotebookLM']);
    expect(noms('creer')).not.toContain('Perplexity');
    expect(d.manquants('demander').map((l) => l.nom)).toEqual(['Grok']);
    d.remettre('demander');
    expect(noms('demander')).toContain('Grok');
    expect(noms('demander')).toContain('Mon Claude');
  });
  it('refuse une adresse dangereuse ou un nom vide', () => {
    expect(d.enregistrerLien({ portail: 'demander', nom: 'x', url: 'javascript:alert(1)' })).toBeNull();
    expect(d.enregistrerLien({ portail: 'demander', nom: 'x', url: 'data:text/html,a' })).toBeNull();
    expect(d.enregistrerLien({ portail: 'demander', nom: ' ', url: 'https://exemple.com' })).toBeNull();
    expect(d.enregistrerTravail({ nom: 'x', lien: 'javascript:alert(1)', note: '' })).toBeNull();
    expect(d.enregistrerReunion({ nom: 'x', jour: '2026-12-24', heure: 60, lien: 'file:///x' })).toBeNull();
    expect(d.enregistrerCreation({ nom: 'x', atelier: '', lien: 'data:,a', echeance: null, note: '' })).toBeNull();
    expect(magasin.lignes.notes).toHaveLength(0);
  });
});

describe('contenus', () => {
  it('garde les fiches hors du Carnet, les corrige et les efface', () => {
    const id = d.enregistrerProche({ prenom: 'Ami', cercle: 2, tel: '', dernier: null, note: '' })!;
    d.noterContact(id, '2026-12-24');
    expect(d.proches()).toEqual([{ id, prenom: 'Ami', cercle: 2, tel: '', dernier: '2026-12-24', note: '' }]);
    d.supprimerProche(id);
    expect(d.proches()).toHaveLength(0);
    const m = d.enregistrerModele({ nom: 'Étude', description: '', texte: 'Plan' })!;
    d.enregistrerModele({ id: m, nom: 'Étude biblique', description: '', texte: 'Plan' });
    expect(d.modeles().map((x) => x.nom)).toEqual(['Étude biblique']);
  });
  it('coche les jours quand une idée est publiée, et garde la publication en corrigeant', () => {
    const id = d.enregistrerIdee({ texte: 'Une idée', prevu: null })!;
    d.publierIdee(id, '2026-12-24');
    d.enregistrerIdee({ id, texte: 'Corrigée', prevu: null });
    expect(d.idees()[0]).toMatchObject({ texte: 'Corrigée', publiee: '2026-12-24' });
    expect([...d.publications()]).toEqual(['2026-12-24']);
    d.cocher('2026-12-24');
    expect(d.publications().size).toBe(0);
  });
  it('garde l’avancement et l’ordre d’un travail ou d’une création quand on les corrige', () => {
    const c = d.enregistrerCreation({ nom: 'Affiche', atelier: 'd-canva', lien: '', echeance: null, note: '' }, 10)!;
    d.changerCreation(c, { etape: 3 });
    d.enregistrerCreation({ id: c, nom: 'Affiche 2', atelier: 'd-canva', lien: '', echeance: null, note: '' }, 99);
    expect(d.creations()[0]).toMatchObject({ nom: 'Affiche 2', etape: 3, touche: 10 });
    const t = d.enregistrerTravail({ nom: 'Rapport', lien: 'docs.google.com', note: 'partie 3' }, 5)!;
    d.changerTravail(t, { fini: true });
    expect(d.travaux()[0]).toMatchObject({ lien: 'https://docs.google.com/', fini: true, touche: 5 });
  });
});
