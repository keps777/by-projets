// Les écritures d'« Agents IA » : régler un agent, coller une veille, ranger un épisode, et ce que voit Appius.
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { horloge } from '../../data/temps.svelte.ts';
import { ecrireFiche } from '../commun/donnees.ts';
import { activite } from './activite.ts';
import { agent, agents, ajouterEpisode, collerVeille, depublier, editions, episodes, marquerLue, modifierEpisode, publier, regler, remettre, supprimerEdition, supprimerEpisode } from './depot.ts';
import { semaine } from '../winning-luther-ia/depot.ts';
import { lundi } from '../winning-luther-ia/logique.ts';

const a = (iso: string) => { vi.setSystemTime(new Date(iso)); horloge.maintenant = Date.now(); };

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  await magasin.fermer();
  await magasin.ouvrir(nouvelId());
  a('2027-01-10T09:00:00-05:00');
});
afterEach(() => { vi.useRealTimers(); });

describe('les agents', () => {
  it('démarrent avec les huit agents de départ, sans veille ni épisode', () => {
    expect(agents().map((x) => x.nom)).toEqual(['Kanata', 'Amerigo', 'Kamer', 'IAlpha', 'Appius', 'Olympe', 'Apollos', 'Théo', 'MentorIA']);
    expect(editions('ia')).toEqual([]);
    expect(episodes('ia')).toEqual([]);
  });
  it('se règlent et reviennent au départ en gardant le notebook', () => {
    regler('ztf', { nom: 'Tite', sources: ['https://www.youtube.com/@exemple'], notebook: 'https://notebooklm.google.com/notebook/abc' });
    expect(agent('ztf')).toMatchObject({ nom: 'Tite', sources: ['https://www.youtube.com/@exemple'], theme: 'Les enseignements du Fr TA' });
    regler('ztf', { rythme: 14 });
    expect(agent('ztf')?.nom).toBe('Tite');
    expect(agent('ztf')?.rythme).toBe(14);
    remettre('ztf');
    expect(agent('ztf')).toMatchObject({ nom: 'Théo', sources: ['https://soundcloud.com/rvcast', 'https://podcasts.apple.com/podcast/id1178781292', 'https://articles4revival.com/category/video/yt-channel-ztfministry/'], rythme: 7, notebook: 'https://notebooklm.google.com/notebook/abc' });
    expect(agent('inconnu')).toBeNull();
  });
});

describe('veilles et épisodes', () => {
  it('colle une veille, la lit, la supprime', () => {
    expect(collerVeille('ia', '   ')).toBeNull();
    const vieille = collerVeille('ia', '## Ancienne\nEn clair : avant.', '2027-01-01')!;
    const id = collerVeille('ia', '## Neuve\nEn clair : maintenant.')!;
    expect(editions('ia').map((e) => [e.jour, e.points[0].titre, e.lue])).toEqual([['2027-01-10', 'Neuve', false], ['2027-01-01', 'Ancienne', false]]);
    expect(editions('canada')).toEqual([]);
    marquerLue(id);
    expect(editions('ia')[0].lue).toBe(true);
    supprimerEdition(vieille);
    expect(editions('ia')).toHaveLength(1);
  });
  it('range un épisode par son lien, le marque vu, le retire', () => {
    const id = ajouterEpisode('canada', { titre: ' Kanata · 10 janv. ', media: null, lien: 'https://notebooklm.google.com/notebook/x' });
    expect(episodes('canada')).toEqual([{ id, agent: 'canada', jour: '2027-01-10', titre: 'Kanata · 10 janv.', media: null, lien: 'https://notebooklm.google.com/notebook/x', vu: false }]);
    modifierEpisode(id, { vu: true });
    expect(episodes('canada')[0].vu).toBe(true);
    supprimerEpisode(id);
    expect(episodes('canada')).toEqual([]);
  });
});

describe('MentorIA et Winning - Luther IA', () => {
  it('publier une idée coche le rythme de la semaine, annuler la retire', () => {
    const id = collerVeille('wli', '# Propositions de contenu\n## 3 outils pour réviser\nEn clair : une vidéo courte.\n# En buzz dans l’IA\n## Un nouveau modèle')!;
    const e = editions('wli')[0];
    expect(e.points.map((p) => p.rubrique)).toEqual(['Propositions de contenu', 'En buzz dans l’IA']);
    publier(id, 0, 'video');
    publier(id, 0, 'video');
    expect(semaine(lundi('2027-01-10')).video).toHaveLength(1);
    expect(editions('wli')[0].publies).toEqual({ 0: { geste: 'video', jour: '2027-01-10' } });
    depublier(id, 0);
    expect(semaine(lundi('2027-01-10')).video ?? []).toHaveLength(0);
    expect(editions('wli')[0].publies).toEqual({});
  });
});

describe('ce que voit Appius', () => {
  it('prend le dernier jour où une application a écrit une fiche', () => {
    expect(activite().find((x) => x.app.id === 'finances')?.derniere).toBeNull();
    ecrireFiche('finances:reglage', { x: 1 });
    const f = activite().find((x) => x.app.id === 'finances')!;
    expect(f.nom).toBe('Finances');
    expect(f.derniere).toBe('2027-01-10');
    // Les fiches des agents eux-mêmes ne comptent pour aucune application.
    collerVeille('ia', '## A');
    expect(activite().filter((x) => x.derniere).map((x) => x.app.id)).toEqual(['finances']);
  });
});
