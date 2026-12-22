import { describe, expect, it } from 'vitest';
import { aConclure, annuler, casesDuMois, classer, compteARebours, compter, joursDeCampagne, minutesProposees, parcours, pasCourant, prochaine, resume, samediProchain, equipe, invitation } from './logique.ts';
import { changerGenre, listeDeDepart, nouvelleAction, type Action, type Saisie } from './modele.ts';

let n = 0;
const id = () => `i${++n}`;
const saisie: Saisie = { genre: 'sortie', nom: '', jour: '2026-12-23', debut: 17 * 60, fin: 19 * 60, lieu: ' Coin sud ', rdv: '', objectif: '', campagne: null };
const faire = (p: Partial<Action> = {}): Action => ({ ...nouvelleAction(saisie, id), ...p });
const faite = (jour: string, conversations = 0) => { const a = faire({ jour }); return { ...a, direct: { ...a.direct, debut: 0, fin: 1, conversations } }; };

describe('une nouvelle action', () => {
  it('prend le genre pour nom et commence sa liste par l’autorisation', () => {
    const a = faire();
    expect([a.nom, a.lieu]).toEqual(['Sortie', 'Coin sud']);
    expect(a.liste[0]).toMatchObject({ texte: 'Autorisation', permission: true, fait: false });
  });
  it('au changement de genre, seule la ligne d’autorisation change', () => {
    const liste = [...listeDeDepart('sortie', id), { id: 'x', texte: 'Banderole', note: '', qui: null, fait: true }];
    const l = changerGenre(liste, 'film', id);
    expect(l[0].texte).toBe('Salle et film');
    expect(l.filter((x) => x.permission)).toHaveLength(1);
    expect(l.at(-1)?.texte).toBe('Banderole');
  });
});

describe('les pas', () => {
  it('avancent : prier, préparer, inviter, agir, suivre', () => {
    let a = faire();
    expect(pasCourant(a)).toBe(0);
    a = { ...a, priere: '2026-12-22' };
    expect(pasCourant(a)).toBe(1);
    a = { ...a, liste: a.liste.map((x) => ({ ...x, fait: true })) };
    expect(pasCourant(a)).toBe(2);
    a = { ...a, invitationsFaites: true };
    expect(pasCourant(a)).toBe(3);
    a = { ...a, direct: { ...a.direct, debut: 1, fin: 2 } };
    expect(pasCourant(a)).toBe(4);
    a = { ...a, rapport: { le: '2026-12-23', humeur: null, retenir: '', compter: false, minutes: 0, personnes: 0, ames: 0, saisies: [] }, suivi: '2026-12-26' };
    expect(pasCourant(a)).toBe(5);
  });
});

describe('prochaine action et actions à conclure', () => {
  it('prend celle en direct, sinon la première à venir', () => {
    const passee = faire({ jour: '2026-12-01' }), demain = faire({ jour: '2026-12-23' }), loin = faire({ jour: '2027-01-12' });
    expect(prochaine([loin, passee, demain], '2026-12-22')?.id).toBe(demain.id);
    const direct = { ...passee, direct: { ...passee.direct, debut: 5 } };
    expect(prochaine([loin, direct, demain], '2026-12-22')?.id).toBe(direct.id);
    expect(aConclure([loin, direct, demain], '2026-12-22')).toEqual([]);
    expect(aConclure([passee, faite('2026-12-10'), demain], '2026-12-22').map((a) => a.jour)).toEqual(['2026-12-10', '2026-12-01']);
  });
});

describe('temps et dates', () => {
  it('compte à rebours', () => {
    expect(compteARebours(-1)[0]).toBe('Go');
    expect(compteARebours(30 * 60_000)[0]).toBe('30 min');
    expect(compteARebours(27 * 3_600_000)[0]).toBe('27 h');
    expect(compteARebours(72 * 3_600_000)[0]).toBe('3 j');
  });
  it('cases d’un mois, lundi en tête, et samedi suivant', () => {
    const c = casesDuMois('2026-12');
    expect(c.slice(0, 2)).toEqual([null, '2026-12-01']);
    expect(c).toHaveLength(32);
    expect(samediProchain('2026-12-23')).toBe('2026-12-26');
    expect(samediProchain('2026-12-26')).toBe('2027-01-02');
  });
  it('propose la durée du direct, ou l’horaire prévu s’il a été oublié', () => {
    const a = faire();
    expect(minutesProposees(a, 0)).toBe(120);
    expect(minutesProposees({ ...a, direct: { ...a.direct, debut: 0, fin: 45 * 60_000 } }, 0)).toBe(45);
    expect(minutesProposees({ ...a, direct: { ...a.direct, debut: 0 } }, 20 * 3_600_000)).toBe(120);
  });
});

describe('compteurs', () => {
  it('« −1 » annule le dernier ajout, sans descendre sous zéro', () => {
    let d = faire().direct;
    d = compter(compter(d, 'conversations'), 'contacts');
    d = annuler(d);
    expect([d.conversations, d.contacts]).toEqual([1, 0]);
    d = annuler(annuler(d));
    expect(d.conversations).toBe(0);
  });
});

describe('parcours et campagnes', () => {
  it('ne compte que les actions faites de l’année', () => {
    const p = parcours([faite('2026-12-10', 4), faite('2026-03-02', 1), faite('2025-12-10', 9), faire()], '2026');
    expect([p.total, p.mois[2], p.mois[11], p.nombres.conversations]).toEqual([2, 1, 1, 5]);
  });
  it('résume une campagne et classe la prochaine d’abord', () => {
    const c = { id: 'c', nom: 'Noël', debut: '2026-12-19', fin: '2026-12-31' };
    const r = resume(c, [{ ...faite('2026-12-19'), campagne: 'c' }, faire({ campagne: 'c' })], '2026-12-22');
    expect([r.faites, r.actions.length, r.etat]).toEqual([1, 2, 'En cours']);
    expect(joursDeCampagne(r)?.filter(Boolean)).toHaveLength(1);
    expect(joursDeCampagne(r)).toHaveLength(13);
    const finie = resume({ id: 'f', nom: 'Été', debut: '2026-07-01', fin: '2026-07-02' }, [], '2026-12-22');
    expect(finie.etat).toBe('Terminée');
    expect(classer([finie, r])[0].c.id).toBe('c');
  });
});

describe('équipe et invitation', () => {
  it('« Toi » en tête, un équipier supprimé disparaît', () => {
    const a = faire({ equipe: [{ m: 'm1', role: 'Prière' }, { m: 'parti', role: '' }] });
    expect(equipe(a, [{ id: 'm1', prenom: 'A' }]).map((g) => g.prenom)).toEqual(['Toi', 'A']);
  });
  it('le texte d’invitation dit quoi, quand, où', () => {
    expect(invitation(faire())).toBe('Sortie : mercredi 23 décembre à 17 h, Coin sud. Tu viens avec moi ?');
  });
});
