import { describe, expect, it } from 'vitest';
import { aNoter, anneeDe, carteAnnee, datesDe, occurrences, prochaineDate, semainesDe } from './calendrier.ts';
import { texteInvitation } from './inviter.ts';
import type { Note, Rencontre } from './modele.ts';

const r = (p: Partial<Rencontre> = {}): Rencontre => ({ id: 'r', titre: 'Cellule', jour: '2026-12-03', heure: '18:30', lieu: '', hebdo: true, sauf: [], reponses: {}, ...p });
const note = (jour: string, rencontre: string | null = null): Note => ({ id: jour, rencontre, jour, titre: 'T', lieu: '', presents: [], recu: '', donne: '', prier: '' });

describe('dates d’une rencontre', () => {
  it('répète chaque semaine à partir de la première date, sans les dates retirées', () => {
    expect(datesDe(r({ sauf: ['2026-12-17'] }), '2026-11-01', '2026-12-31')).toEqual(['2026-12-03', '2026-12-10', '2026-12-24', '2026-12-31']);
    expect(datesDe(r(), '2026-12-21', '2026-12-27')).toEqual(['2026-12-24']);
  });
  it('une seule fois', () => {
    expect(datesDe(r({ hebdo: false }), '2026-12-01', '2026-12-31')).toEqual(['2026-12-03']);
    expect(prochaineDate(r({ hebdo: false }), '2026-12-04')).toBeNull();
    expect(prochaineDate(r({ hebdo: false, jour: '2028-03-01' }), '2026-12-04')).toBe('2028-03-01');
    expect(prochaineDate(r(), '2026-12-25')).toBe('2026-12-31');
  });
  it('classe par jour puis heure', () => {
    const l = occurrences([r({ id: 'soir' }), r({ id: 'matin', heure: '06:00' })], '2026-12-21', '2026-12-27');
    expect(l.map((o) => o.rencontre.id)).toEqual(['matin', 'soir']);
  });
  it('propose la dernière date passée pas encore notée', () => {
    expect(aNoter([r()], [], '2026-12-25')?.jour).toBe('2026-12-24');
    expect(aNoter([r()], [note('2026-12-24', 'r')], '2026-12-25')).toBeNull();
    expect(aNoter([r({ reponses: { '2026-12-24': 'non' } })], [], '2026-12-25')).toBeNull();
  });
});

describe('carte de l’année', () => {
  it('compte les semaines ISO', () => {
    expect(semainesDe(2026)).toHaveLength(53);
    expect(semainesDe(2027)).toHaveLength(52);
    expect(anneeDe('2027-01-01')).toBe(2026);
    expect(anneeDe('2027-01-04')).toBe(2027);
  });
  it('dresse les semaines vécues, une fois chacune', () => {
    const c = carteAnnee(2026, [note('2026-12-22'), note('2026-12-24'), note('2026-03-02')], '2026-12-24');
    expect(c.vecues).toBe(2);
    expect(c.ecoulees).toBe(52);
    expect(c.paves.filter((p) => p.ici)).toHaveLength(1);
    expect(c.paves.find((p) => p.ici)?.vecue).toBe(true);
  });
});

describe('invitation', () => {
  it('tient en une phrase, sans destinataire', () => {
    expect(texteInvitation(r({ lieu: 'chez nous' }), '2026-12-24', '2026-12-24')).toBe('Cellule · jeudi 24 décembre · 18 h 30 · chez nous. Tu viens ?');
  });
});
