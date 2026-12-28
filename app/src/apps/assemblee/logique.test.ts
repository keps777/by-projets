import { describe, expect, it } from 'vitest';
import { aRappeler, basculerPresence, bilan, jalons, manquees, prochaine, prochaineDate, programmeDeDepart, programmeSuivant } from './logique.ts';
import { completerRencontre, SANS_MULTIPLICATION, type Personne, type Reglage, type Rencontre } from './modele.ts';
import { delai, heureMots, jourCourt, jourTitre, lienWhatsApp, messageInvitation, messageProgramme, messageRappel } from './textes.ts';

const reglage: Reglage = { nom: '', debut: '2027-01-01', heure: '19:00', lieu: 'Chez moi', semaines: 1, multiplication: SANS_MULTIPLICATION };
const r = (jour: string, c: Partial<Rencontre> = {}): Rencontre => completerRencontre({ id: jour, jour, ...c });
const p = (id: string, c: Partial<Personne> = {}): Personne => ({ id, prenom: id, etape: 'membre', pas: '', depuis: '2026-12-01', rappele: null, ...c });

describe('la prochaine rencontre', () => {
  it('suit la série et saute les dates tenues ou « pas cette fois »', () => {
    expect(prochaineDate(reglage, [], '2026-12-28')).toBe('2027-01-01');
    expect(prochaineDate(reglage, [], '2027-01-02')).toBe('2027-01-08');
    expect(prochaineDate({ ...reglage, semaines: 2 }, [], '2027-01-02')).toBe('2027-01-15');
    expect(prochaineDate(reglage, [r('2027-01-01', { tenue: true }), r('2027-01-08', { sautee: true })], '2027-01-01')).toBe('2027-01-15');
  });
  it('une rencontre vécue en avance remplit sa date de la série', () => {
    expect(prochaineDate(reglage, [r('2026-12-31', { tenue: true, prevu: '2027-01-01' })], '2026-12-31')).toBe('2027-01-08');
  });
  it('propose une date passée de deux jours, puis passe à la suivante', () => {
    expect(prochaine(reglage, [], '2027-01-03')).toMatchObject({ id: '', jour: '2027-01-01', lieu: 'Chez moi', heure: '19:00' });
    expect(prochaine(reglage, [], '2027-01-04')!.jour).toBe('2027-01-08');
  });
  it('garde celle qu’on a commencé à préparer ; rien sans réglage', () => {
    expect(prochaine(reglage, [r('2026-12-20')], '2027-01-04')!.id).toBe('2026-12-20');
    expect(prochaine(null, [], '2027-01-04')).toBeNull();
  });
  it('reprend le programme de la dernière (qui compris), sans le passage', () => {
    expect(programmeSuivant([])).toEqual(programmeDeDepart());
    const programme = programmeDeDepart().slice(1, 3).map((m) => ({ ...m, qui: 'Sam', passage: m.genre === 'parole' ? 'Jean 15' : '' }));
    expect(programmeSuivant([r('2027-01-01', { programme })])).toEqual(programme.map((m) => ({ ...m, passage: '' })));
  });
});

describe('les personnes', () => {
  it('rappelle celles qu’on attendait ou déjà venues, absentes la dernière fois', () => {
    const l = [
      r('2027-01-01', { tenue: true, presents: ['a', 'n'], attendus: ['a', 'b'] }),
      r('2027-01-08', { tenue: true, presents: [], attendus: ['a', 'b', 'n'] })
    ];
    const gens = [p('a'), p('b'), p('n', { etape: 'nouveau' }), p('i', { etape: 'invite' }), p('tard', { depuis: '2027-01-08' })];
    expect(aRappeler(gens, l).map((x) => [x.personne.id, x.fois])).toEqual([['b', 2], ['a', 1], ['n', 1]]);
  });
  it('ne rappelle plus après des nouvelles, puis de nouveau à l’absence suivante', () => {
    const l = [r('2027-01-01', { tenue: true, attendus: ['a'] })];
    expect(aRappeler([p('a', { rappele: '2027-01-01' })], l)).toHaveLength(0);
    expect(aRappeler([p('a', { rappele: '2027-01-01' })], [...l, r('2027-01-08', { tenue: true, attendus: ['a'] })])).toHaveLength(1);
    expect(manquees(p('a'), [...l, r('2027-01-08', { tenue: true, presents: ['a'] })])).toBe(0);
  });
  it('un invité qui vient pour la première fois devient nouveau ; on peut revenir en arrière', () => {
    const inv = p('i', { etape: 'invite' });
    const une = basculerPresence(r('2027-01-01'), inv, []);
    expect(une).toMatchObject({ rencontre: { presents: ['i'], nouveaux: ['i'] }, personne: { etape: 'nouveau' } });
    const retour = basculerPresence(une.rencontre, une.personne, [une.rencontre]);
    expect(retour).toMatchObject({ rencontre: { presents: [], nouveaux: [] }, personne: { etape: 'invite' } });
  });
  it('un membre présent n’est pas compté comme nouveau', () => {
    expect(basculerPresence(r('2027-01-01'), p('a'), []).rencontre.nouveaux).toEqual([]);
  });
});

describe('le parcours', () => {
  it('compte les rencontres tenues seulement', () => {
    expect(bilan([
      r('2027-01-01', { tenue: true, presents: ['a', 'b', 'c'], nouveaux: ['c'], decisions: 1 }),
      r('2027-01-08', { tenue: true, presents: ['a', 'b'], baptemes: 2 }),
      r('2027-01-15', { presents: ['a'], decisions: 9 })
    ])).toEqual({ tenues: 2, moyenne: 2.5, nouveaux: 1, decisions: 1, baptemes: 2 });
    expect(bilan([]).moyenne).toBe(0);
  });
  it('réunit les trois jalons de la deuxième assemblée', () => {
    expect(jalons(SANS_MULTIPLICATION, [])).toEqual([false, false, false]);
    expect(jalons({ animateur: 'a', lieu: 'Chez Paul', date: '2027-06-01', neeLe: null }, [p('a')])).toEqual([true, true, true]);
    expect(jalons({ ...SANS_MULTIPLICATION, animateur: 'parti' }, [p('a')])[0]).toBe(false);
  });
});

describe('les mots', () => {
  it('dit les dates et les heures', () => {
    expect(jourTitre('2027-01-01')).toBe('Vendredi 1er janvier');
    expect([jourCourt('2027-01-08'), jourCourt('2027-03-05'), jourCourt('2026-11-06'), jourCourt('2026-12-04')]).toEqual(['8 janv.', '5 mars', '6 nov.', '4 déc.']);
    expect([heureMots('19:00'), heureMots('18:30'), heureMots('')]).toEqual(['19 h', '18 h 30', '']);
    expect([delai('2027-01-01', '2027-01-01'), delai('2027-01-04', '2027-01-01'), delai('2026-12-30', '2027-01-01')]).toEqual(['aujourd’hui', 'dans 3 jours', 'il y a 2 jours']);
  });
  it('écrit l’invitation sans les noms, et le programme avec', () => {
    const x = r('2027-01-01', { heure: '19:00', lieu: 'Chez moi', programme: programmeDeDepart().map((m) => ({ ...m, qui: 'Sam', passage: m.genre === 'parole' ? 'Jean 15' : '' })) });
    const inv = messageInvitation(x, '');
    expect(inv).toContain('vendredi 1er janvier à 19 h (Chez moi)');
    expect(inv).toContain('La Parole (Jean 15)');
    expect(inv).not.toContain('Sam');
    expect(messageProgramme(x)).toContain('• Repas : Sam');
    expect(messageRappel('Léa', null)).toBe('Salut Léa ! Tu nous as manqué à l’assemblée. Comment vas-tu ?');
    expect(lienWhatsApp('a b')).toBe('https://wa.me/?text=a%20b');
  });
});
