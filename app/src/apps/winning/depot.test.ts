// Winning - General : le contenu de départ et ce qui est écrit par-dessus ; les sorties et les décisions vont au rapport.
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { valeursDuProjet } from '../../data/requetes.ts';
import { pointParCode } from '../commun/donnees.ts';
import { dechiffrer } from './contenu.ts';
import { ecrire, lireCollection, lireDoc, normaliser, signature, type Base } from './depot.ts';

const base: Base = { objections: [{ id: 'o1', data: { titre: 'Une' } }, { id: 'o2', data: { titre: 'Deux' } }] };
const crm = 'data/users/moi/crm';
const total = (code: string, cle: string) => valeursDuProjet(pointParCode(code)!.projet_id!).filter((v) => v.cle === cle).reduce((n, v) => n + Number(v.valeur), 0);

beforeEach(async () => {
  await magasin.fermer();
  await magasin.ouvrir(nouvelId());
  for (const [ordre, code] of ['EVANG', 'ÂMES'].entries()) {
    magasin.ecrire('points_rapport', { id: nouvelId(), code, libelle: code, projet_id: nouvelId(), mesures: [{ cle: 'nombre:personnes', sous_projet_id: null }, { cle: 'temps', sous_projet_id: null }], ordre, actif: true });
  }
});

describe('contenu et fiches', () => {
  it('corrige, ajoute et retire sans toucher au contenu de départ', () => {
    ecrire(base, 'objections/o1', { titre: 'Une, corrigée' });
    ecrire(base, 'objections/o2', null);
    ecrire(base, 'objections/o3', { titre: 'Trois' });
    expect(lireCollection(base, 'objections')).toEqual([{ id: 'o1', data: { titre: 'Une, corrigée' } }, { id: 'o3', data: { titre: 'Trois' } }]);
    expect(lireDoc(base, 'objections/o2')).toBeNull();
    ecrire(base, 'objections/o3', null);
    expect(lireCollection(base, 'objections').map((d) => d.id)).toEqual(['o1']);
    expect(base.objections).toHaveLength(2);
  });

  it('range les contacts hors du nom de l’utilisateur, et la signature suit les changements', () => {
    expect(normaliser(`${crm}/contacts/a`)).toBe('crm/contacts/a');
    const avant = signature(`${crm}/contacts`);
    ecrire(base, crm, { motifs: ['Prier ensemble'] });
    expect(signature(`${crm}/contacts`)).toBe(avant);
    ecrire(base, `${crm}/contacts/a`, { nom: 'A', sortieId: 's1' });
    expect(signature(`${crm}/contacts`)).not.toBe(avant);
    expect(lireCollection(base, `${crm}/contacts`)).toHaveLength(1);
    expect(lireDoc(base, crm)).toEqual({ motifs: ['Prier ensemble'] });
  });
});

describe('rapport', () => {
  it('une sortie terminée donne son temps et ses personnes à EVANG, une seule fois', () => {
    const debut = '2027-01-02T15:00:00.000Z';
    ecrire(base, `${crm}/sorties/s1`, { debut });
    ecrire(base, `${crm}/contacts/a`, { nom: 'A', sortieId: 's1' });
    ecrire(base, `${crm}/contacts/b`, { nom: 'B', sortieId: 's1' });
    expect(total('EVANG', 'nombre:personnes')).toBe(0);
    const fin = { debut, fin: '2027-01-02T16:00:00.000Z' };
    ecrire(base, `${crm}/sorties/s1`, fin);
    ecrire(base, `${crm}/sorties/s1`, { ...fin, lieu: 'Campus' });
    expect([total('EVANG', 'temps'), total('EVANG', 'nombre:personnes')]).toEqual([3600, 2]);
  });

  it('une personne hors sortie compte, une décision compte une âme, et retirer annule', () => {
    ecrire(base, `${crm}/contacts/c`, { nom: 'C', sortieId: null });
    ecrire(base, `${crm}/contacts/c`, { nom: 'C', sortieId: null, decision: true });
    expect([total('EVANG', 'nombre:personnes'), total('ÂMES', 'nombre:ames')]).toEqual([1, 1]);
    ecrire(base, `${crm}/contacts/c`, null);
    expect([total('EVANG', 'nombre:personnes'), total('ÂMES', 'nombre:ames')]).toEqual([0, 0]);
  });
});

describe('contenu chiffré', () => {
  it('s’ouvre avec la bonne clé, et seulement avec elle', async () => {
    const brut = crypto.getRandomValues(new Uint8Array(32)), iv = crypto.getRandomValues(new Uint8Array(12));
    const gz = new Uint8Array(await new Response(new Blob([JSON.stringify(base)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
    const k = await crypto.subtle.importKey('raw', brut, 'AES-GCM', false, ['encrypt']);
    const code = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, gz));
    const paquet = new Uint8Array([...iv, ...code]);
    expect(await dechiffrer(paquet, btoa(String.fromCharCode(...brut)))).toEqual(base);
    await expect(dechiffrer(paquet, btoa(String.fromCharCode(...new Uint8Array(32))))).rejects.toThrow();
  });
});
