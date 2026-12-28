import { describe, expect, it } from 'vitest';
import { aVenir, chronoTexte, delai, duree, dureeTexte, engagementsOuverts, etatDe, heureTexte, horaires, joursSansRetraite, passees } from './logique.ts';
import { completer, type Retraite } from './modele.ts';
import { blocsDuModele, CLES_MODELES, MODELES, prochainSamedi } from './modeles.ts';

let n = 0;
const id = () => `b${++n}`;
const r = (nom: string, jour: string, plus: Partial<Retraite> = {}): Retraite => completer({ id: nom, jour, ...plus });
const cours = { bloc: 'b', depuis: 1, passe: {}, avant: { jour: '2026-12-28', heure: 540 } };

describe('modèles', () => {
  it('3 h, une journée de 8 h et 24 h tombent juste', () => {
    expect(CLES_MODELES.map((c) => duree(blocsDuModele(c, id)))).toEqual([180, 480, 1440]);
  });
  it('les 24 heures reprennent les repères de Luther Life', () => {
    const h = horaires(MODELES['24h'].heure, blocsDuModele('24h', id));
    const a = (titre: string) => heureTexte(h.find((x) => x.bloc.titre === titre)!.debut);
    expect([a('Me poser devant Dieu'), a('Repas et silence'), a('Repas'), a('Nuit'), a('Merci et clôture')]).toEqual(['6 h', '12 h 30', '19 h', '22 h', '5 h 30']);
  });
  it('propose le prochain samedi, jamais aujourd’hui', () => {
    expect(prochainSamedi('2026-12-28')).toBe('2027-01-02');
    expect(prochainSamedi('2027-01-02')).toBe('2027-01-09');
  });
});

describe('textes', () => {
  it('heures, durées, chrono et délais', () => {
    expect([heureTexte(540), heureTexte(845), heureTexte(1470)]).toEqual(['9 h', '14 h 05', '0 h 30']);
    expect([dureeTexte(45), dureeTexte(180), dureeTexte(90)]).toEqual(['45 min', '3 h', '1 h 30']);
    expect([chronoTexte(5), chronoTexte(725), chronoTexte(3723)]).toEqual(['0:05', '12:05', '1:02:03']);
    expect([delai('2026-12-28', '2026-12-28'), delai('2026-12-29', '2026-12-28'), delai('2027-01-02', '2026-12-28'), delai('2026-12-25', '2026-12-28')])
      .toEqual(['aujourd’hui', 'demain', 'dans 5 jours', 'il y a 3 jours']);
  });
});

describe('classement', () => {
  const liste = [
    r('loin', '2027-02-01'), r('proche', '2027-01-02'), r('manquee', '2026-12-01'),
    r('close', '2026-12-20', { close: '2026-12-20', engagements: [{ id: 'e1', texte: 'Appeler Paul', fait: false }, { id: 'e2', texte: 'Fait', fait: true }] }),
    r('cours', '2026-12-28', { cours })
  ];
  it('à venir : la plus proche d’abord ; passées : la plus récente d’abord', () => {
    expect(aVenir(liste, '2026-12-28').map((x) => x.id)).toEqual(['proche', 'loin']);
    expect(passees(liste, '2026-12-28').map((x) => x.id)).toEqual(['close', 'manquee']);
    expect(liste.map(etatDe)).toEqual(['prevue', 'prevue', 'prevue', 'close', 'cours']);
  });
  it('seuls les engagements ouverts remontent', () => {
    expect(engagementsOuverts(liste).map((x) => x.engagement.texte)).toEqual(['Appeler Paul']);
  });
  it('les jours posés au Fil sans retraite prévue, à venir seulement', () => {
    expect(joursSansRetraite(['2027-01-09', '2027-01-02', '2027-01-09', '2026-12-05'], liste, '2026-12-28')).toEqual(['2027-01-09']);
  });
});
