import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { tempsParJour } from '../commun/donnees.ts';
import { avancerEpisode, chiffresDe, chiffresPasses, conversations, corrigerChiffres, episodes, garderConversation, garderEpisode, garderPersonne, oterConversation, oterPersonne, personne, personnes, prier, repondu, soir } from './depot.ts';
import { chiffresVides } from './logique.ts';

const jour = '2026-12-23';
const nouvelle = (prenom: string) => garderPersonne({ prenom, stade: 'recu', pas: '', quand: null, attend: null, question: '' })!;
const conv = (personneId: string, x: Partial<Parameters<typeof garderConversation>[0]> = {}) => garderConversation({
  personne: personneId, jour, suite: 'continuer', entendu: 'a', dit: 'b', pas: 'Lire ensemble', quand: '2026-12-25', vus: false, minutes: 0, question: '', ...x
})!;

beforeEach(async () => {
  await magasin.fermer();
  await magasin.ouvrir(nouvelId());
  magasin.ecrire('points_rapport', { id: nouvelId(), code: 'EVANG', libelle: 'EVANG', projet_id: nouvelId(), mesures: [], ordre: 0, actif: true });
});

describe('après la conversation', () => {
  it('met la personne à jour : pas, jour, étape et question en attente', () => {
    const id = nouvelle('Essai');
    conv(id, { suite: 'question', question: 'Pourquoi ?' });
    expect(personne(id)).toMatchObject({ stade: 'discute', pas: 'Lire ensemble', quand: '2026-12-25', attend: jour, question: 'Pourquoi ?' });
    repondu(id);
    expect(personne(id)).toMatchObject({ attend: null, question: '' });
    conv(id, { vus: true });
    expect(personne(id)?.stade).toBe('rencontre');
  });
  it('« Pas maintenant » ne fait pas monter l’étape', () => {
    const id = nouvelle('Essai');
    conv(id, { suite: 'attendre' });
    expect(personne(id)?.stade).toBe('recu');
  });
  it('corriger une ancienne page ne touche ni l’attente ni le prochain pas', () => {
    const id = nouvelle('Essai');
    const ancienne = conv(id, { jour: '2026-12-20', pas: 'Vieux pas' });
    conv(id, { suite: 'question', question: 'Et ?', pas: 'Nouveau pas' });
    conv(id, { id: ancienne, jour: '2026-12-20', pas: 'Corrigé' });
    expect(personne(id)).toMatchObject({ pas: 'Nouveau pas', attend: jour });
    expect(conversations()).toHaveLength(2);
  });
  it('compte le temps au point EVANG, sans doubler, et le retire avec la page', () => {
    const id = nouvelle('Essai');
    const c = conv(id, { minutes: 20 });
    conv(id, { id: c, minutes: 30 });
    expect(tempsParJour('EVANG').get(jour)).toBe(1800);
    oterConversation(c);
    expect(tempsParJour('EVANG').get(jour) ?? 0).toBe(0);
  });
  it('retirer une personne efface ses pages', () => {
    const id = nouvelle('Essai'), autre = nouvelle('Autre');
    conv(id);
    conv(autre);
    oterPersonne(id);
    expect([personnes().length, conversations().length]).toEqual([1, 1]);
  });
});

it('refuse un prénom ou un titre vide, et fait avancer un épisode jusqu’à « En ligne »', () => {
  expect(nouvelle('  ')).toBeNull();
  const id = garderEpisode({ titre: 'Essai', genre: 'quiz', pour: '', etape: 2, prevu: null, lien: '', note: '' })!;
  avancerEpisode(id);
  avancerEpisode(id);
  expect(episodes()[0].etape).toBe(3);
  expect(garderEpisode({ titre: ' ', genre: 'quiz', pour: '', etape: 0, prevu: null, lien: '', note: '' })).toBeNull();
});

it('garde les chiffres corrigés pour leur semaine seulement', () => {
  corrigerChiffres('2026-12-16', { ...chiffresVides(), recu: 40 });
  expect([chiffresDe(jour), chiffresPasses(jour)?.recu]).toEqual([null, 40]);
  corrigerChiffres('2026-12-16', chiffresVides());
  expect(chiffresPasses(jour)).toBeNull();
});

it('note la prière du soir sans changer les prénoms affichés', () => {
  const ids = ['A', 'B', 'C', 'D'].map(nouvelle);
  prier(ids[0], jour);
  expect(soir()?.ids).toHaveLength(3);
  expect(personne(ids[0])?.prie).toBe(jour);
  prier(ids[0], jour);
  expect(personne(ids[0])?.prie).toBeNull();
});
