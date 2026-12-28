// Les écritures de « Retraites » : départ, une seule saisie au point PA, suppression, blocs de Luther Life.
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { horloge } from '../../data/temps.svelte.ts';
import { ajouterTache } from '../../data/actions/taches.ts';
import { tempsParJour } from '../commun/donnees.ts';
import { allerAuBloc, annulerDepart, cloturer, commencer, creer, joursPosesAuFil, minutesPriees, noterPriere, noterRecu, retirerPriere, retraite, retraites, supprimer, terminer } from './depot.ts';
import { blocsDuModele } from './modeles.ts';

const a = (iso: string) => { vi.setSystemTime(new Date(iso)); horloge.maintenant = Date.now(); };
const prevue = () => ({ jour: '2027-01-02', heure: 540, lieu: '', intention: 'La paix', sujets: [], blocs: blocsDuModele('3h', nouvelId) });

function relierPA() {
  const rubrique = nouvelId(), projet = nouvelId();
  magasin.ecrire('rubriques', { id: rubrique, nom: 'Dieu', couleur: '#000000', ordre: 0 });
  magasin.ecrire('projets', { id: projet, rubrique_id: rubrique, nom: 'Prière', ordre: 0 });
  magasin.ecrire('points_rapport', { id: nouvelId(), code: 'PA', libelle: 'PA', projet_id: projet, ordre: 0, actif: true } as never);
}

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  await magasin.fermer();
  await magasin.ouvrir(nouvelId());
  a('2026-12-28T09:00:00-05:00');
});
afterEach(() => { vi.useRealTimers(); });

describe('vivre et clôturer', () => {
  it('date la retraite au départ, et la rend comme avant si on s’est trompé', () => {
    const id = creer(prevue()), autre = creer(prevue());
    expect(commencer(id)).toBe(true);
    expect(retraite(id)).toMatchObject({ jour: '2026-12-28', heure: 540 });
    expect(commencer(autre)).toBe(false);
    annulerDepart(id);
    expect(retraite(id)).toMatchObject({ jour: '2027-01-02', heure: 540, cours: null });
  });

  it('note le temps de prière une seule fois au point PA', () => {
    relierPA();
    const id = creer(prevue());
    commencer(id);
    noterRecu(id, '  Sois tranquille  ');
    a('2026-12-28T09:12:00-05:00');
    allerAuBloc(id, retraite(id)!.blocs[1].id);
    a('2026-12-28T09:40:00-05:00');
    terminer(id);
    a('2026-12-28T11:00:00-05:00');
    expect(minutesPriees(retraite(id)!)).toBe(12);
    cloturer(id, 12);
    cloturer(id, 12);
    expect(noterPriere(id, 30)).toBe(true);
    expect(tempsParJour('PA').get('2026-12-28')).toBe(720);
    expect(magasin.lignes.saisies).toHaveLength(1);
    expect(retraite(id)).toMatchObject({ close: '2026-12-28', saisie: { minutes: 12 }, recus: [{ texte: 'Sois tranquille', bloc: 'Me poser devant Dieu' }] });
    retirerPriere(id);
    expect(tempsParJour('PA').get('2026-12-28')).toBeUndefined();
    expect(retraite(id)!.saisie).toBeNull();
  });

  it('sans projet au point PA, clôture quand même ; supprimer garde le temps noté', () => {
    const id = creer(prevue());
    commencer(id);
    cloturer(id, 20);
    expect(retraite(id)).toMatchObject({ close: '2026-12-28', saisie: null });
    relierPA();
    expect(noterPriere(id, 20)).toBe(true);
    supprimer(id);
    expect(retraites()).toHaveLength(0);
    expect(tempsParJour('PA').get('2026-12-28')).toBe(1200);
  });
});

describe('Luther Life', () => {
  it('retrouve les jours où la retraite de 24 h a posé des blocs', () => {
    const tache = (titre: string) => ajouterTache({ titre, projetId: null, regle: { frequence: 'une_fois', debut: '2027-01-09', fin: { type: 'aucune' } }, heureDebut: 360, dureeMin: 30, rappelMin: 10 });
    tache('Autre chose');
    expect(joursPosesAuFil()).toEqual([]);
    tache('Retraite · Ouverture');
    expect(joursPosesAuFil()).toEqual(['2027-01-09']);
  });
});
