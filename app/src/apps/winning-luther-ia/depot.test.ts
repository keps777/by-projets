// Les écritures de Winning - Luther IA : fiches, saisies au rapport, semaine et rendez-vous.
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { horloge } from '../../data/temps.svelte.ts';
import { ajouterPersonne, basculerPriere, changerEtape, demandes, garderRendezVous, garderSuite, noterDemandes, personne, personnes, reglages, retirerDuRapport, semaine, supprimerPersonne, supprimerRendezVous, toucher, unRendezVous } from './depot.ts';
import { compte } from './logique.ts';
import type { RendezVous } from './modele.ts';

const a = (iso: string) => { vi.setSystemTime(new Date(iso)); horloge.maintenant = Date.now(); };
const rv: RendezVous = { sorte: 'tournoi', titre: '', jour: '2026-12-28', heure: null, lieu: '', tenu: true, presents: 8, places: 100, inscrits: 0, mentors: 0 };

function relier() {
  const rubrique = nouvelId();
  magasin.ecrire('rubriques', { id: rubrique, nom: 'Dieu', couleur: '#000000', ordre: 0 });
  for (const code of ['EVANG', 'ÂMES']) {
    const projet = nouvelId();
    magasin.ecrire('projets', { id: projet, rubrique_id: rubrique, nom: code, ordre: 0 });
    magasin.ecrire('points_rapport', { id: nouvelId(), code, libelle: code, projet_id: projet, ordre: 0, actif: true } as never);
  }
}
const saisies = () => magasin.lignes.saisies.length;

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  await magasin.fermer();
  await magasin.ouvrir(nouvelId());
  a('2026-12-28T09:00:00-05:00');
});
afterEach(() => { vi.useRealTimers(); });

describe('personnes', () => {
  it('démarre vide et ne garde qu’un prénom, une étape, un prochain pas', () => {
    expect(personnes()).toEqual([]);
    const id = ajouterPersonne({ prenom: '  Sam ', etape: 'interesse', suite: { texte: ' ', jour: null } });
    expect(personne(id)).toEqual({ prenom: 'Sam', etape: 'interesse', suite: null, prie: null, cree: '2026-12-28', rapport: {} });
    garderSuite(id, { texte: 'Café', jour: '' });
    basculerPriere(id);
    expect(personne(id)).toMatchObject({ suite: { texte: 'Café', jour: null }, prie: '2026-12-28' });
    basculerPriere(id);
    expect(personne(id)!.prie).toBeNull();
  });

  it('écrit au rapport une fois, corrige avec l’étape, et garde ce qui est compté à la suppression', () => {
    relier();
    const id = ajouterPersonne({ prenom: 'Sam', etape: 'evangile', suite: null });
    expect(saisies()).toBe(1);
    changerEtape(id, 'cru');
    changerEtape(id, 'cru');
    expect(saisies()).toBe(2);
    changerEtape(id, 'ami');
    expect(saisies()).toBe(0);
    changerEtape(id, 'evangile');
    retirerDuRapport(id);
    expect(saisies()).toBe(0);
    changerEtape(id, 'cru');
    expect(saisies()).toBe(1);
    supprimerPersonne(id);
    expect(personnes()).toEqual([]);
    expect(saisies()).toBe(1);
  });

  it('n’écrit rien quand le point n’est relié à aucun projet', () => {
    ajouterPersonne({ prenom: 'Sam', etape: 'cru', suite: null });
    expect(saisies()).toBe(0);
  });
});

describe('semaine et rendez-vous', () => {
  it('un tournoi tenu coche sa semaine, et le retirer la décoche', () => {
    toucher('2026-12-28', 'tournoi', 0);
    const id = garderRendezVous(null, rv);
    garderRendezVous(id, { ...rv, presents: 9 });
    expect(compte(semaine('2026-12-28'), 'tournoi')).toBe(1);
    supprimerRendezVous(id);
    expect(compte(semaine('2026-12-28'), 'tournoi')).toBe(0);
  });

  it('ne tient pas un rendez-vous à venir', () => {
    const id = garderRendezVous(null, { ...rv, jour: '2027-01-09' });
    expect(unRendezVous(id)!.tenu).toBe(false);
    expect(compte(semaine('2027-01-04'), 'tournoi')).toBe(0);
  });

  it('date une coche rattrapée au dimanche de sa semaine', () => {
    toucher('2026-12-21', 'video', 0);
    expect(semaine('2026-12-21').video).toEqual([{ jour: '2026-12-27' }]);
  });

  it('garde les demandes du mois et les objectifs de départ', () => {
    noterDemandes('2026-12', 7.4);
    noterDemandes('2026-11', -3);
    expect([demandes('2026-12'), demandes('2026-11')]).toEqual([7, 0]);
    expect(reglages()).toMatchObject({ video: 2, linkedin: 1, demandes: 100, places: 100, echeance: '2028-01-01' });
  });
});
