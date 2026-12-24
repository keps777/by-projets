import { describe, expect, it } from 'vitest';
import { adresseSure } from './adresses.ts';
import { composer } from './demander.ts';
import { DEFAUTS, PORTAILS, colonnes, duPortail, fusion, nomPropose, signeDe } from './liens.ts';
import { enHeure, enLignes, enMinutes, outilDe, quand, reunions, enCours } from './ouvrage.ts';
import { depuis, enRouge, parAttente, placer, type Proche } from './proches.ts';
import { ideeDuJour, semaine, type Idee } from './publier.ts';

const p = (id: string, dernier: string | null, cercle: 1 | 2 | 3 = 1): Proche => ({ id, prenom: id, cercle, tel: '', dernier, note: '' });

describe('liens', () => {
  it('donne à chaque portail des outils d’origine valides', () => {
    for (const { id } of PORTAILS) expect(duPortail(fusion([]), id).length).toBeGreaterThan(2);
    for (const l of DEFAUTS) expect(adresseSure(l.url), l.nom).not.toBeNull();
    expect(new Set(DEFAUTS.map((l) => l.id)).size).toBe(DEFAUTS.length);
  });
  it('remplace, retire et ajoute ; écarte les adresses refusées venues d’ailleurs', () => {
    const liens = fusion([
      { id: 'd-claude', portail: 'demander', nom: 'Mon Claude', url: 'https://claude.ai/' },
      { ...DEFAUTS[1], supprime: true },
      { id: 'x', portail: 'demander', nom: 'Perplexity', url: 'https://perplexity.ai' },
      { id: 'y', portail: 'demander', nom: 'Piège', url: 'javascript:alert(1)' }
    ]);
    expect(duPortail(liens, 'demander').map((l) => l.nom)).toEqual(['Mon Claude', 'Gemini', 'Grok', 'NotebookLM', 'Perplexity']);
  });
  it('propose un nom, un signe au trait et des colonnes', () => {
    expect(nomPropose('https://www.perplexity.ai/x')).toBe('Perplexity');
    expect(nomPropose('javascript:alert(1)')).toBe('');
    expect(signeDe({ url: 'https://zoom.us/join', portail: 'travailler' })).toBe('visio');
    expect(signeDe({ url: 'https://inconnu.example/', portail: 'creer' })).toBe('palette');
    expect([2, 4, 5, 6, 7, 8].map(colonnes)).toEqual([3, 4, 5, 3, 4, 4]);
  });
});

describe('demande', () => {
  const m = { id: '1', nom: 'Étude', description: '', texte: 'Fais un plan.' };
  it('joint le modèle, à la place prévue sinon avant', () => {
    expect(composer('  Romains 8 ', null)).toBe('Romains 8');
    expect(composer('Romains 8', m)).toBe('Fais un plan.\n\nRomains 8');
    expect(composer('Romains 8', { ...m, texte: 'Explique {demande} simplement.' })).toBe('Explique Romains 8 simplement.');
    expect(composer('', m)).toBe('Fais un plan.');
    expect(composer('$& $1', { ...m, texte: '[{demande}]' })).toBe('[$& $1]');
  });
});

describe('proches', () => {
  const jour = '2026-12-24';
  it('met en rouge qui attend le plus, jamais noté d’abord, personne si tout est d’aujourd’hui', () => {
    const l = [p('a', '2026-12-20'), p('b', null), p('c', '2026-12-01')];
    expect(parAttente(l).map((x) => x.id)).toEqual(['b', 'c', 'a']);
    expect(enRouge(l, jour)?.id).toBe('b');
    expect(enRouge([p('a', jour)], jour)).toBeNull();
    expect(enRouge([], jour)).toBeNull();
    expect([depuis(null, jour), depuis(jour, jour), depuis('2026-12-23', jour), depuis('2026-12-18', jour)]).toEqual(['Jamais noté', 'Aujourd’hui', 'Hier', '6 jours']);
  });
  it('place chacun sans doublon et compte ceux qui n’entrent pas', () => {
    const { places, autres } = placer(Array.from({ length: 20 }, (_, i) => p(String(i), null)));
    expect(places.length).toBe(15);
    expect(autres).toBe(5);
    expect(new Set(places.map((x) => `${x.x},${x.y}`)).size).toBe(15);
    expect(placer([p('loin', null, 3)]).places[0]).toMatchObject({ x: 36, y: 180 });
  });
});

describe('publier', () => {
  it('donne la semaine du lundi au dimanche', () => {
    const s = semaine('2026-12-24', new Set(['2026-12-21']));
    expect(s[0]).toMatchObject({ jour: '2026-12-21', publie: true });
    expect(s[3]).toMatchObject({ ici: true, aVenir: false });
    expect(s[6]).toMatchObject({ jour: '2026-12-27', aVenir: true });
  });
  it('choisit l’idée du jour, puis en retard, puis sans date, puis la prochaine', () => {
    const i = (id: string, prevu: string | null, publiee: string | null = null): Idee => ({ id, texte: id, prevu, publiee });
    const l = [i('libre', null), i('demain', '2026-12-25'), i('retard', '2026-12-22'), i('jour', '2026-12-24'), i('faite', '2026-12-24', '2026-12-24')];
    const de = (x: Idee[]) => ideeDuJour(x, '2026-12-24')?.id;
    expect(de(l)).toBe('jour');
    expect(de(l.filter((x) => x.id !== 'jour'))).toBe('retard');
    expect(de([l[1], l[0]])).toBe('libre');
    expect(de([l[1]])).toBe('demain');
    expect(de([l[4]])).toBeUndefined();
    expect(ideeDuJour(l, '2026-12-24', 'demain')?.id).toBe('demain');
  });
});

describe('travaux, réunions, créations', () => {
  it('range les travaux et les réunions', () => {
    expect(enCours([{ touche: 1, fini: false }, { touche: 3, fini: true }, { touche: 2, fini: false }]).map((x) => x.touche)).toEqual([2, 1]);
    const r = (jour: string, heure: number) => ({ id: jour + heure, nom: '', jour, heure, lien: '' });
    const x = reunions([r('2026-12-25', 60), r('2026-12-24', 1080), r('2026-12-24', 540), r('2026-12-01', 60)], '2026-12-24');
    expect(x.aujourdhui.map((y) => y.heure)).toEqual([540, 1080]);
    expect([x.suivantes.length, x.passees.length]).toEqual([1, 1]);
  });
  it('écrit les heures, les jours, les lignes et le nom de l’outil', () => {
    expect([enHeure(1080), enHeure(545), enMinutes('18:05'), enMinutes('25:00')]).toEqual(['18 h', '9 h 05', 1085, null]);
    expect(['2026-12-24', '2026-12-25', '2026-12-26', '2027-01-01'].map((j) => quand(j, '2026-12-24'))).toEqual(['Aujourd’hui', 'Demain', 'samedi', '1er janv. 2027']);
    expect(enLignes('Affiche de la conférence de janvier', 11, 3)).toEqual(['Affiche de', 'la', 'conférence…']);
    expect(outilDe('https://docs.google.com/document/d/1', DEFAUTS)).toBe('Docs');
    expect(outilDe('https://www.exemple.com/x', DEFAUTS)).toBe('exemple.com');
    expect(outilDe('', DEFAUTS)).toBe('');
  });
});
