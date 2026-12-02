import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { beforeEach, describe, expect, it } from 'vitest';
import { magasin } from '../../data/magasin.svelte.ts';
import { session } from '../../data/auth.svelte.ts';
import { horloge } from '../../data/temps.svelte.ts';
import { ajouterTache } from '../../data/actions/taches.ts';
import { blocsDuJour } from '../../data/requetes.ts';
import { choixMensuels, construireRegle, DELAIS_RAPPEL, lireDuree, optionsDuree, optionsJours, prevuParDefaut, projetEnCours, rappelsDe, repartirRappels, repetitionDe, reglerRepetition, resume, texteJours, unionMesures, type MetriqueSource } from './tache.ts';
import { changeLaSerie, modifierOccurrence, modifierSerie, modifierSuivantes } from './edition.ts';
import { disposer } from './disposition.ts';

const M = (cle: string, type: MetriqueSource['type'], nom: string, unite = '', cible: number | null = null, periode_cible: MetriqueSource['periode_cible'] = 'jour'): MetriqueSource => ({ cle, type, nom, unite, cible, periode_cible, options: null });

describe('formulaire de tâche', () => {
  it('réunit les mesures des sous-projets sans doublon, le temps en dernier', () => {
    const u = unionMesures([
      { nom: '7 chapitres par jour', metriques: [M('nombre:chapitres', 'nombre', 'Chapitres lus', 'chapitres', 7), M('temps', 'temps', 'Temps', 'min', 2700), M('reference:passages', 'reference', 'Passages')] },
      { nom: 'Nouveau Testament', metriques: [M('nombre:chapitres', 'nombre', 'Chapitres', 'chapitres', 260, 'total')] }
    ]);
    expect(u.map((m) => m.cle)).toEqual(['nombre:chapitres', 'reference:passages', 'temps']);
    expect(u[0].alimente).toEqual(['7 chapitres par jour', 'Nouveau Testament']);
    expect(unionMesures([]).map((m) => m.cle)).toEqual(['temps']);
  });
  it('propose une valeur prévue à partir de l’objectif', () => {
    expect(prevuParDefaut({ type: 'temps', cible: null, periode: null, options: null }, 45, 1)).toBe(2700);
    expect(prevuParDefaut({ type: 'nombre', cible: 7, periode: 'jour', options: null }, 45, 1)).toBe(7);
    expect(prevuParDefaut({ type: 'fois', cible: 6, periode: 'semaine', options: null }, 45, 3)).toBe(2);
    expect(prevuParDefaut({ type: 'reference', cible: null, periode: null, options: null }, 45, 1)).toBeNull();
    expect(prevuParDefaut({ type: 'fois', cible: null, periode: null, options: null }, 45, 1)).toBe(1);
  });
  it('construit la règle de récurrence', () => {
    const base = { debut: '2026-10-08', jours: [3, 0, 3], mensuel: 'jour_du_mois' as const, fin: 'fois' as const, finDate: '2026-10-31', finFois: 10 };
    expect(construireRegle({ ...base, rec: 'hebdo' })).toEqual({ frequence: 'hebdo', debut: '2026-10-08', jours: [0, 3], fin: { type: 'fois', fois: 10 } });
    expect(construireRegle({ ...base, rec: 'une_fois' })).toEqual({ frequence: 'une_fois', debut: '2026-10-08', fin: { type: 'aucune' } });
    expect(construireRegle({ ...base, rec: 'mensuel', mensuel: 'rang' }).mensuel).toEqual({ mode: 'rang', rang: 2, jour: 3 });
    expect(choixMensuels('2026-10-08').map((c) => c.label)).toEqual(['Le 8 de chaque mois', 'Le 2ᵉ jeudi du mois']);
    expect(texteJours([2, 0])).toBe('2 fois par semaine · lun., mer.');
  });
  it('résume la tâche', () => {
    const regle = construireRegle({ debut: '2026-10-08', rec: 'hebdo', jours: [3], mensuel: 'jour_du_mois', fin: 'aucune', finDate: '', finFois: 1 });
    expect(resume({ titre: 'Rencontre avec Christopher', heure: 1140, duree: 45, regle, nbSousProjets: 1, avecProjet: true, rappel: 10 }))
      .toBe('Rencontre avec Christopher · 19:00–19:45 · chaque jeudi · alimente 1 sous-projet · rappel 10 min avant');
  });
});

describe('modifier une tâche (avec le magasin)', () => {
  const NOW = Date.parse('2026-10-05T09:00:00Z'); // 05:00 à Toronto, lundi
  const regle = { frequence: 'hebdo' as const, debut: '2026-10-05', jours: [0, 3], fin: { type: 'aucune' as const } };
  const base = { titre: 'Rencontre', projetId: null, regle, heureDebut: 19 * 60, dureeMin: 45, rappelMin: 10 };

  beforeEach(async () => {
    await magasin.fermer();
    await Dexie.delete('luther-life-00000000-0000-4000-8000-000000000001');
    horloge.maintenant = NOW;
    await session.demarrer();
  });

  it('toute la série : les occurrences à venir prennent la nouvelle heure', () => {
    const id = ajouterTache(base);
    modifierSerie(id, { ...base, heureDebut: 20 * 60 }, '2026-10-05');
    const b = blocsDuJour('2026-10-08').filter((x) => x.tache.id === id);
    expect(b).toHaveLength(1);
    expect(b[0].debutMin).toBe(20 * 60);
  });

  it('celle-ci et les suivantes : l’ancienne série s’arrête la veille', () => {
    const id = ajouterTache(base);
    const nouvelle = modifierSuivantes(id, '2026-10-12', { ...base, titre: 'Rencontre (nouvelle heure)', heureDebut: 18 * 60 });
    expect(blocsDuJour('2026-10-08').map((b) => b.tache.id)).toEqual([id]);
    const lundi = blocsDuJour('2026-10-12');
    expect(lundi.map((b) => b.tache.id)).toEqual([nouvelle]);
    expect(lundi[0].debutMin).toBe(18 * 60);
  });

  it('cette occurrence : seule elle change d’heure et de durée', () => {
    const id = ajouterTache(base);
    const occ = blocsDuJour('2026-10-08')[0].occ;
    modifierOccurrence(occ.id, '2026-10-08', 7 * 60, 30, 5);
    const b = blocsDuJour('2026-10-08')[0];
    expect([b.debutMin, b.finMin, b.occ.exception]).toEqual([7 * 60, 7 * 60 + 30, true]);
    expect(blocsDuJour('2026-10-12').find((x) => x.tache.id === id)?.debutMin).toBe(19 * 60);
  });

  it('dispose côte à côte deux blocs du même créneau', () => {
    ajouterTache(base);
    ajouterTache({ ...base, titre: 'Appel' });
    const blocs = blocsDuJour('2026-10-08');
    expect(disposer(blocs.map((b) => ({ debut: b.debutMin, fin: b.finMin }))).map((p) => p.cols)).toEqual([2, 2]);
  });
});

describe('résumé avec plusieurs rappels', () => {
  const base = { titre: 'Visite', heure: 600, duree: 60, regle: { frequence: 'une_fois', debut: '2026-10-06', fin: { type: 'aucune' } } as never, nbSousProjets: 0, avecProjet: false };
  it('nomme chaque délai, du plus lointain au plus proche', () => {
    expect(resume({ ...base, rappel: 10, rappelsAvant: [120, 1440] })).toContain('rappels 1 jour, 2 h, 10 min avant');
    expect(resume({ ...base, rappel: null, rappelsAvant: [] })).toContain('sans rappel');
    expect(resume({ ...base, rappel: 0 })).toContain('rappel à l’heure');
  });
});

describe('durée tapée à la main', () => {
  it('comprend les façons de l’écrire', () => {
    expect(lireDuree('3h45')).toBe(225);
    expect(lireDuree('3 h 45')).toBe(225);
    expect(lireDuree('3:45')).toBe(225);
    expect(lireDuree('4h')).toBe(240);
    expect(lireDuree('4 heures')).toBe(240);
    expect(lireDuree('1,5 h')).toBe(90);
    expect(lireDuree('45 min')).toBe(45);
    expect(lireDuree('225')).toBe(225);
    expect(lireDuree('2h30min')).toBe(150);
  });
  it('borne entre 5 min et 24 h, et refuse ce qui n’est pas une durée', () => {
    expect(lireDuree('1')).toBe(5);
    expect(lireDuree('30h')).toBe(1440);
    expect(lireDuree('')).toBeNull();
    expect(lireDuree('bientôt')).toBeNull();
  });
});

describe('formulaire simplifié', () => {
  it('ne propose que les projets en cours', () => {
    expect(projetEnCours('actif', ['en_cours', 'termine'])).toBe(true);
    expect(projetEnCours('actif', [])).toBe(true);
    expect(projetEnCours('actif', ['termine', 'archive'])).toBe(false);
    expect(projetEnCours('actif', ['brouillon'])).toBe(false);
    expect(projetEnCours('actif', ['brouillon', 'a_valider'])).toBe(true);
    expect(projetEnCours('pause', ['en_cours'])).toBe(false);
    expect(projetEnCours('archive', [])).toBe(false);
  });
  it('un menu de répétition pour tout', () => {
    expect(repetitionDe('hebdo', [0, 1, 2, 3, 4])).toBe('semaine');
    expect(repetitionDe('hebdo', [6, 5])).toBe('weekend');
    expect(repetitionDe('hebdo', [2])).toBe('hebdo');
    expect(repetitionDe('quotidien', [])).toBe('quotidien');
    expect(reglerRepetition('semaine', 2, [2])).toEqual({ rec: 'hebdo', jours: [0, 1, 2, 3, 4] });
    expect(reglerRepetition('weekend', 2, [2])).toEqual({ rec: 'hebdo', jours: [5, 6] });
    expect(reglerRepetition('hebdo', 2, [0, 1, 2, 3, 4])).toEqual({ rec: 'hebdo', jours: [2] });
    expect(reglerRepetition('hebdo', 2, [1, 3])).toEqual({ rec: 'hebdo', jours: [1, 3] });
    expect(reglerRepetition('mensuel', 2, [1])).toEqual({ rec: 'mensuel', jours: [1] });
  });
  it('rappels : tous les délais, le plus proche est le principal', () => {
    expect(DELAIS_RAPPEL).toContain(0);
    expect(DELAIS_RAPPEL).toContain(10080);
    expect(rappelsDe(10, [1440, 120, 10])).toEqual([10, 120, 1440]);
    expect(rappelsDe(null, [])).toEqual([]);
    expect(repartirRappels([1440, 15, 120])).toEqual({ rappel: 15, rappelsAvant: [120, 1440] });
    expect(repartirRappels([])).toEqual({ rappel: null, rappelsAvant: [] });
    expect(repartirRappels([0])).toEqual({ rappel: 0, rappelsAvant: [] });
  });
  it('durées et jours des menus', () => {
    expect(optionsDuree(45)).toHaveLength(16);
    expect(optionsDuree(50)).toContain(50);
    expect(optionsDuree(50).indexOf(50)).toBe(optionsDuree(50).indexOf(45) + 1);
    const plus = (j: string, n: number) => new Date(Date.parse(j + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);
    expect(optionsJours('2026-10-12', '2026-10-14', plus)).toHaveLength(8);
    expect(optionsJours('2026-10-12', '2026-12-01', plus).at(-1)).toBe('2026-12-01');
  });
});

describe('modifier une tâche : ce qui concerne toute la série', () => {
  const avant = { titre: 'Projets personnels', projetId: null, regle: { frequence: 'quotidien', debut: '2026-11-20', fin: { type: 'aucune' } }, alarme: false, rappelsAvant: [], sousProjetIds: [], attendus: [] };
  it('l’heure, la durée et le rappel ne changent pas la série ; le nom, le projet, la répétition, si', () => {
    expect(changeLaSerie(avant, { ...avant })).toBe(false);
    expect(changeLaSerie(avant, { ...avant, titre: '  Projets personnels  ' })).toBe(false);
    expect(changeLaSerie(avant, { ...avant, regle: { fin: { type: 'aucune' }, debut: '2026-11-20', frequence: 'quotidien' } })).toBe(false); // clés rangées autrement
    expect(changeLaSerie(avant, { ...avant, titre: 'Mes projets' })).toBe(true);
    expect(changeLaSerie(avant, { ...avant, projetId: 'p1' })).toBe(true);
    expect(changeLaSerie(avant, { ...avant, regle: { frequence: 'hebdo', debut: '2026-11-20', jours: [0, 1], fin: { type: 'aucune' } } })).toBe(true);
    expect(changeLaSerie(avant, { ...avant, alarme: true })).toBe(true);
    expect(changeLaSerie(avant, { ...avant, rappelsAvant: [120] })).toBe(true);
    expect(changeLaSerie(avant, { ...avant, sousProjetIds: ['s1'] })).toBe(true);
    expect(changeLaSerie(avant, { ...avant, attendus: [{ cle: 'temps', valeur: 3600 }] })).toBe(true);
  });
});

describe('lienSur', () => {
  it('ajoute https, garde http(s)/mailto/tel, refuse le reste', async () => {
    const { lienSur, lienCourt } = await import('./tache.ts');
    expect(lienSur('zoom.us/j/1')).toBe('https://zoom.us/j/1');
    expect(lienSur('  http://a.fr ')).toBe('http://a.fr');
    expect(lienSur('mailto:a@b.fr')).toBe('mailto:a@b.fr');
    expect(lienSur('javascript:alert(1)')).toBe('');
    expect(lienSur('deux mots')).toBe('');
    expect(lienSur('')).toBe('');
    expect(lienCourt('https://www.zoom.us/j/1/')).toBe('zoom.us/j/1');
  });
});
