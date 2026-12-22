import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { estDeLivre } from '../../data/actions/livres.ts';
import { enregistrerCroisade, croisadeParDefaut, basculerSuivi } from '../../data/actions/croisade.ts';
import { preparer, texteDuContenu } from '../../screens/rapports/calcul.ts';
import { donneesRapport, rapportDuJour } from '../../screens/rapports/donnees.ts';
import { enregistrerSession } from '../../screens/rapports/session.ts';
import { compteRenduDuJour, envoisEnregistres, noterJourEnvoye } from './envois.ts';

beforeEach(async () => { await magasin.fermer(); await magasin.ouvrir(nouvelId()); });

const signature = { nom: 'Ami', langue: 'fr' as const };

function poser() {
  const projet = nouvelId(), id = nouvelId();
  magasin.ecrire('points_rapport', { id, code: 'PA', libelle: 'Prière seule', projet_id: projet, mesures: [{ cle: 'temps', sous_projet_id: null }], ordre: 0, actif: true });
  enregistrerSession(projet, '2026-12-22', 3600);
  const compte = () => { const d = donneesRapport(); return compteRenduDuJour(preparer(d), d, '2026-12-22', [id], signature); };
  return { compte };
}

describe('compte-rendu d’un jour', () => {
  it('écrit le texte des Rapports, croisade comprise', () => {
    const { compte } = poser();
    expect(compte().texte).toBe('*Rapport · 22 décembre 2026 · Ami*\n\n1. *PA* : 1h00');
    enregistrerCroisade({ ...croisadeParDefaut('2026-12-22'), codes: ['PA'] });
    basculerSuivi('2026-12-22');
    expect(compte().texte).toContain('* Day : 1/40\n* Recherche de Dieu seul : 1h00/6h\n* Un profil ZTF écouté : Oui, 1/40\n\n1. *PA* : 1h00');
  });
  it('marque le jour envoyé comme les Rapports et garde ce qui est parti', () => {
    const { compte } = poser();
    const c = compte();
    noterJourEnvoye(c, 'Mentor · 12');
    noterJourEnvoye(c, 'Mentor · 12');
    const r = rapportDuJour('2026-12-22');
    expect(r?.envoye_a).toBeTruthy();
    expect(texteDuContenu(r?.contenu, 'Ami', 'fr')).toBe(c.texte);
    const fiches = envoisEnregistres();
    expect(fiches).toHaveLength(1);
    expect(fiches[0].envois.at(-1)).toMatchObject({ destinataire: 'Mentor · 12', texte: c.texte });
    // Les fiches restent hors du Carnet.
    expect(magasin.lignes.notes.every((n) => estDeLivre(n))).toBe(true);
  });
});
