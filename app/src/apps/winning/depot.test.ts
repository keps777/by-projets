import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { donneesDeDepart } from '../../data/seed.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { PREFIXES, fiches, pointParCode } from '../commun/donnees.ts';
import { changerEtape, garderOffre, noterConversation, objectifJour, offres, personne, personnes, reglerObjectif, retirerOffre, retirerSemence, semences } from './depot.ts';

beforeEach(async () => {
  await magasin.fermer();
  const uid = nouvelId();
  await magasin.ouvrir(uid);
  const d = donneesDeDepart(uid, 'Test');
  for (const p of d.points) magasin.ecrire('points_rapport', p);
});

const total = (code: string, cle: string) => {
  const projet = pointParCode(code)!.projet_id;
  const saisies = new Set(magasin.lignes.saisies.filter((s) => s.projet_id === projet).map((s) => s.id));
  return magasin.lignes.saisie_valeurs.filter((v) => v.cle === cle && saisies.has(v.saisie_id)).reduce((n, v) => n + Number(v.valeur_num), 0);
};
const note = { personne: null, prenom: 'Test', suite: { texte: 'Revoir', jour: '2000-01-01', heure: null }, etape: 'reflechit' as const, projet: null, minutes: 15, don: null };

describe('conversations et rapport', () => {
  it('compte la personne et le temps au point EVANG, l’âme au point ÂMES, et corrige', () => {
    noterConversation(note);
    expect([total('EVANG', 'nombre:personnes'), total('EVANG', 'temps'), total('ÂMES', 'nombre:ames')]).toEqual([1, 900, 0]);
    const s = semences()[0].id;
    changerEtape(s, 'cru');
    expect([total('EVANG', 'nombre:personnes'), total('ÂMES', 'nombre:ames')]).toEqual([1, 1]);
    retirerSemence(s);
    expect([total('EVANG', 'nombre:personnes'), total('EVANG', 'temps'), total('ÂMES', 'nombre:ames')]).toEqual([0, 0, 0]);
    expect(semences()).toHaveLength(0);
  });
  it('ne garde d’une personne que le prénom et les étapes ; la conversation ne porte aucun nom', () => {
    const id = noterConversation({ ...note, prenom: ' Alex ', don: 'Évangile de Jean' })!;
    expect(Object.keys(personne(id)!).sort()).toEqual(['faites', 'prenom', 'suite']);
    expect(personne(id)!.prenom).toBe('Alex');
    expect(personne(id)!.faites.map((f) => f.texte)).toEqual(['Première conversation', 'Évangile de Jean : donné']);
    expect(fiches(`${PREFIXES.winning}semence:`)[0].note.texte).not.toContain('Alex');
  });
  it('ajoute le rendez-vous échu au chemin quand on revoit la personne', () => {
    const id = noterConversation(note)!;
    noterConversation({ ...note, personne: id, prenom: '', suite: null });
    expect(personnes()).toHaveLength(1);
    expect(personne(id)!.faites.map((f) => f.texte)).toEqual(['Première conversation', 'Revoir']);
    expect(personne(id)!.suite).toBeNull();
  });
  it('compte sans prénom, sans créer de personne', () => {
    expect(noterConversation({ ...note, prenom: '' })).toBeNull();
    expect([personnes().length, semences().length]).toEqual([0, 1]);
  });
});

describe('réglages et liens', () => {
  it('garde l’objectif et les liens ; retirer rend l’emplacement de départ', () => {
    expect(objectifJour()).toBe(1);
    reglerObjectif(3);
    expect(objectifJour()).toBe(3);
    expect(offres().map((o) => o.id)).toEqual(['jean', 'video', 'eglise']);
    garderOffre('video', { titre: 'Ma vidéo', detail: '', lien: 'https://exemple.org' });
    const autre = garderOffre(null, { titre: 'Site', detail: '', lien: 'https://exemple.net' });
    expect(offres()).toHaveLength(4);
    retirerOffre('video');
    retirerOffre(autre);
    expect(offres().map((o) => [o.titre, o.lien !== ''])).toEqual([['Évangile de Jean', true], ['Une vidéo', false], ['Une église près d’ici', false]]);
  });
});
