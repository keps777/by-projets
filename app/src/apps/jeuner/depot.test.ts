// Les écritures de « Jeûner » : fiches d'avant relues, bornes, retrait et « Annuler ».
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { horloge } from '../../data/temps.svelte.ts';
import { ecrireFiche } from '../commun/donnees.ts';
import { annulation } from './annulation.svelte.ts';
import { ajouterDate, creerProjet, deplacerDate, marquerRompu, memoire, modifierProjet, projet, projets, retirerDate, supprimerProjet } from './depot.ts';
import { ajouterDemande, repondre, retirerDemande } from './depot-demandes.ts';
import { ecrireMot, mots, supprimerMot } from './depot-mots.ts';

const base = { intention: 'La paix', forme: '18h' as const, quoi: '', avec: '' };
const jours = (id: string) => projet(id)!.jeunes.map((j) => j.jour);

beforeEach(async () => {
  await magasin.fermer();
  await magasin.ouvrir(nouvelId());
  annulation.oublier();
  horloge.maintenant = Date.parse('2026-12-22T10:00:00-05:00');
});

describe('fiches', () => {
  it('relit et complète une fiche de la première version', () => {
    ecrireFiche('jeuner:projet:v1', { id: 'v1', intention: 'La sagesse', forme: '15h', avec: 'Paul', creeLe: '2026-12-01', jeunes: [{ id: 'j1', jour: '2026-12-22', etape: 'Demander', rompu: null, prieres: [400] }], exauce: null });
    ecrireFiche('jeuner:mot:m1', { id: 'm1', jour: '2026-12-01', minutes: 600, genre: 'recu', texte: 'Ancien mot', projetId: 'v1' });
    expect(projets()).toHaveLength(1);
    expect(projet('v1')).toMatchObject({ demandes: [], quoi: '', jeunes: [{ prieres: [400] }] });
    expect(mots()[0].texte).toBe('Ancien mot');
    ajouterDemande('v1', 'Une demande');
    expect(projet('v1')!.demandes![0].texte).toBe('Une demande');
    expect(projet('v1')!.avec).toBe('Paul');
  });
});

describe('bornes', () => {
  it('un jour de nourriture vécu compte encore après suppression, sauf si on annule', () => {
    const id = creerProjet({ ...base, jours: ['2026-12-22'] });
    marquerRompu(id, projet(id)!.jeunes[0].id, { jour: '2026-12-22', minutes: 600 });
    supprimerProjet(id);
    expect(memoire()).toEqual(['2026-12-22']);
    const autre = creerProjet({ ...base, jours: ['2026-12-23', '2026-12-24'] });
    expect(ajouterDate(autre, '2026-12-25', '')).toMatch(/3 jours/);
  });
  it('« Annuler » rend le jeûne supprimé et oublie la mémoire', () => {
    const id = creerProjet({ ...base, jours: ['2026-12-22'] });
    marquerRompu(id, projet(id)!.jeunes[0].id, { jour: '2026-12-22', minutes: 600 });
    supprimerProjet(id);
    annulation.faire();
    expect(jours(id)).toEqual(['2026-12-22']);
    expect(memoire()).toEqual([]);
  });
  it('« Annuler » remet un jour retiré ; une nouvelle date efface l’offre', () => {
    const id = creerProjet({ ...base, jours: ['2026-12-22', '2026-12-29'] });
    retirerDate(id, projet(id)!.jeunes[0].id);
    expect(jours(id)).toEqual(['2026-12-29']);
    annulation.faire();
    expect(jours(id)).toEqual(['2026-12-22', '2026-12-29']);
    retirerDate(id, projet(id)!.jeunes[0].id);
    expect(ajouterDate(id, '2026-12-22', '')).toBeNull();
    expect(annulation.offre).toBeNull();
  });
  it('déplace un jour sans dépasser les bornes', () => {
    const id = creerProjet({ ...base, jours: ['2026-12-23', '2026-12-24', '2026-12-25'] });
    creerProjet({ ...base, jours: ['2027-01-10'] });
    const [a] = projet(id)!.jeunes;
    expect(deplacerDate(id, a.id, '2027-01-10')).toMatch(/Un seul/);
    expect(deplacerDate(id, a.id, '2026-12-26')).toBeNull();
    expect(jours(id)).toEqual(['2026-12-24', '2026-12-25', '2026-12-26']);
  });
  it('pas plus de 8 jours pour un même jeûne', () => {
    const id = creerProjet({ ...base, jours: Array.from({ length: 8 }, (_, i) => `2027-0${i + 1}-05`) });
    expect(ajouterDate(id, '2027-10-05', '')).toMatch(/8 jours/);
  });
  it('changer de forme garde celle des jours vécus', () => {
    const id = creerProjet({ ...base, jours: ['2026-12-22', '2026-12-29'] });
    marquerRompu(id, projet(id)!.jeunes[0].id, { jour: '2026-12-22', minutes: 600 });
    modifierProjet(id, { forme: 'autre', quoi: 'Les écrans' });
    expect(projet(id)!.jeunes.map((j) => j.forme)).toEqual(['18h', undefined]);
  });
});

describe('demandes et cahier', () => {
  it('note la réponse et permet de l’annuler ; un retrait revient à sa place', () => {
    const id = creerProjet({ ...base, jours: ['2026-12-22'] });
    ajouterDemande(id, 'Un');
    ajouterDemande(id, 'Deux');
    const [un] = projet(id)!.demandes!;
    repondre(id, un.id, { jour: '2026-12-22', mot: 'Oui' });
    expect(projet(id)!.demandes![0].reponse?.mot).toBe('Oui');
    annulation.faire();
    expect(projet(id)!.demandes![0].reponse).toBeNull();
    retirerDemande(id, un.id);
    annulation.faire();
    expect(projet(id)!.demandes!.map((d) => d.texte)).toEqual(['Un', 'Deux']);
  });
  it('supprime un mot, puis le rend', () => {
    ecrireMot('Merci pour ce jour', 'merci', null, undefined, 'j1');
    supprimerMot(mots()[0].id);
    expect(mots()).toHaveLength(0);
    annulation.faire();
    expect(mots()[0]).toMatchObject({ texte: 'Merci pour ce jour', jeuneId: 'j1' });
  });
  it('l’offre d’annuler s’efface après quelques secondes', () => {
    vi.useFakeTimers();
    annulation.proposer('x', () => {});
    vi.advanceTimersByTime(8001);
    expect(annulation.offre).toBeNull();
    vi.useRealTimers();
  });
});
