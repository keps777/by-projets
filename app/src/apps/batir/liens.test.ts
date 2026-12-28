import { describe, expect, it } from 'vitest';
import { avecMarque, conseilEchange, huitSemaines, messageFranchise, sansEchange } from './codisciple.ts';
import { butsDuMois, cibleEnMots, delaiEnMots, moisRestants, noterPage, pagesDuJour, parDomaine } from './compagne.ts';
import { avecEtat, consignesDuJour, messagePoint, obeissance, periode, pointDeSemaine, pointPret, quandRencontre, semaineDe, tuiles } from './dirigeant.ts';
import { GENRES, ongletsDuLien, sujetDuJour, surtitreDe } from './liens.ts';
import { BUTS, CHAPITRES, PRIERE } from './propositions.ts';
import type { But, Consigne, Defi, Franchise, Sujet } from './liens-modele.ts';

const AUJ = '2026-11-19'; // un jeudi
const consigne = (id: string, p: Partial<Consigne> = {}): Consigne => ({ id, texte: id, etat: 'a_faire', cree: '2026-11-01', ...p });
const sujet = (texte: string, p: Partial<Sujet> = {}): Sujet => ({ id: texte, texte, pour: 'eux', cree: AUJ, porte: [], ...p });

describe('les trois liens', () => {
  it('ont chacun leurs onglets ; le dernier de la future compagne prend le nom du mois visé', () => {
    expect(GENRES.map((g) => g.nom)).toEqual(['Dirigeant', 'Codisciple', 'Future compagne']);
    expect(ongletsDuLien('dirigeant').map((o) => o[1])).toEqual(['Aujourd’hui', 'Consignes', 'Rencontres', 'Honorer']);
    expect(ongletsDuLien('codisciple').map((o) => o[1])).toEqual(['Aujourd’hui', 'Défis', 'Franchise', 'Prière']);
    expect(ongletsDuLien('compagne').at(-1)).toEqual(['etapes', 'Les étapes']);
    expect(ongletsDuLien('compagne', 'Septembre 2030').at(-1)).toEqual(['etapes', 'Septembre 2030']);
    expect(surtitreDe('dirigeant')).toBe('Bâtir · Mon dirigeant');
  });
  it('propose le sujet de prière : les miens d’abord, « Un autre » va plus loin', () => {
    expect(PRIERE.dirigeant).toContain(sujetDuJour(AUJ, 0, [], PRIERE.dirigeant));
    const miens = [sujet('Son voyage'), sujet('Exaucé', { exauce: AUJ }), sujet('Pour moi', { pour: 'moi' })];
    expect(sujetDuJour(AUJ, 0, miens, PRIERE.dirigeant)).toBe('Son voyage');
    expect(sujetDuJour(AUJ, 1, miens, PRIERE.dirigeant)).toBe(PRIERE.dirigeant[0]);
    expect(sujetDuJour(AUJ, 7, miens, PRIERE.dirigeant)).toBe('Son voyage');
  });
});

describe('le point de la semaine', () => {
  const v = (cle: string, jour: string, valeur: number) => ({ cle, jour, valeur });
  const sources = {
    rdqd: [v('fois', '2026-11-16', 1), v('temps', '2026-11-16', 600), v('temps', '2026-11-17', 900), v('fois', '2026-11-08', 1)],
    rencontres: ['2026-11-18', '2026-11-17'],
    priere: [v('temps', '2026-11-16', 3600), v('temps', AUJ, 1200), v('temps', '2026-11-09', 999), v('temps:veille', AUJ, 500)],
    ames: [v('nombre:ames', '2026-11-18', 2), v('nombre:ames', '2026-11-10', 5)]
  };
  it('ne compte que la semaine, un jour de RDQD une seule fois', () => {
    expect(semaineDe(AUJ)).toEqual({ debut: '2026-11-16', fin: AUJ });
    expect(semaineDe(AUJ, true)).toEqual({ debut: '2026-11-09', fin: '2026-11-15' });
    const p = pointDeSemaine(sources, semaineDe(AUJ));
    expect([p.rdqd, p.priere, p.ames]).toEqual([3, 4800, 2]);
    expect(tuiles(p).map((t) => t.valeur)).toEqual(['3/7', '1 h 20', '2']);
    expect(pointPret(p)).toBe(true);
  });
  it('n’invente rien : un point non lié reste vide et n’est pas dans le message', () => {
    const p = pointDeSemaine({ rdqd: null, rencontres: [], priere: [], ames: null }, semaineDe(AUJ));
    expect(tuiles(p).map((t) => t.valeur)).toEqual(['—', '0 min', '—']);
    expect(pointPret(p)).toBe(false);
    expect(messagePoint(p, [])).toBe('Bonjour. Voici mon point de la semaine (du 16 novembre au 19 novembre) :\n• Prière : 0 min');
    expect(periode(semaineDe('2026-11-16'), '2026-11-16')).toBe('le 16 novembre');
  });
  it('dit les consignes faites dans la semaine et celles en cours', () => {
    const texte = messagePoint(pointDeSemaine(sources, semaineDe(AUJ)), [consigne('Écrire', { etat: 'faite', faite: '2026-11-17' }), consigne('Jeûner', { etat: 'en_cours' }), consigne('Vieille', { etat: 'faite', faite: '2026-10-01' })]);
    expect(texte).toContain('• RDQD : 3/7\n• Prière : 1 h 20\n• Âmes : 2\n• Consigne faite : Écrire\n• Consigne en cours : Jeûner');
    expect(texte).not.toContain('Vieille');
  });
});

describe('les consignes et la rencontre', () => {
  it('garde le jour où la consigne est faite, et l’efface si on la rouvre', () => {
    const faite = avecEtat(consigne('a'), 'faite', '2026-11-10');
    expect(avecEtat(faite, 'faite', AUJ).faite).toBe('2026-11-10');
    expect(avecEtat(faite, 'a_faire', AUJ).faite).toBeUndefined();
  });
  it('montre ce qui reste puis le récent, et compte l’obéissance', () => {
    const l = [consigne('faite-vieille', { etat: 'faite', faite: '2026-11-01' }), consigne('faite', { etat: 'faite', faite: '2026-11-18' }), consigne('afaire'), consigne('encours', { etat: 'en_cours' })];
    expect(consignesDuJour(l, AUJ).map((c) => c.id)).toEqual(['encours', 'afaire', 'faite']);
    expect(obeissance(l)).toEqual({ faites: 2, total: 4 });
  });
  it('dit dans combien de jours', () => {
    expect([quandRencontre('2026-11-28', AUJ), quandRencontre(AUJ, AUJ), quandRencontre('2026-11-01', AUJ)]).toEqual(['Samedi · dans 9 jours', 'Jeudi · aujourd’hui', 'Dimanche · passée']);
  });
});

describe('le codisciple', () => {
  const defi: Defi = { id: '2026-11-16', texte: 'Prier', cible: 2, moi: 1, lui: 0 };
  it('compte chaque part ; le défi est relevé quand la mienne est faite', () => {
    const fait = avecMarque(defi, 'moi', AUJ);
    expect([fait.moi, fait.releve]).toEqual([2, AUJ]);
    expect(avecMarque(fait, 'moi', AUJ)).toMatchObject({ moi: 0, releve: undefined });
    expect(avecMarque(defi, 'lui', AUJ)).toMatchObject({ lui: 1, releve: undefined });
  });
  it('compte les jours sans vrai échange, sans rien supposer', () => {
    expect(sansEchange([], AUJ)).toBeNull();
    expect(sansEchange([undefined, '2999-01-01'], AUJ)).toBeNull();
    expect(sansEchange(['2026-11-13', '2026-11-02'], AUJ)).toBe(6);
    expect([conseilEchange(null).titre, conseilEchange(6).suite, conseilEchange(1).titre]).toEqual(['Aucun échange noté', 'Appelle-le ce soir', 'jour sans vrai échange']);
  });
  it('ne coche une semaine que si nous avons répondu tous les deux', () => {
    const f = (id: string, luiARepondu: boolean, oui: Record<string, boolean> = { 0: true }): Franchise => ({ id, oui, mot: '', luiARepondu });
    const s = huitSemaines([f('2026-11-16', true), f('2026-11-09', false), f('2026-11-02', true, {})], '2026-11-16');
    expect(s).toHaveLength(8);
    expect(s[0].semaine).toBe('2026-09-28');
    expect(s.filter((x) => x.deux).map((x) => x.semaine)).toEqual(['2026-11-16']);
  });
  it('n’écrit que ce à quoi j’ai répondu', () => {
    expect(messageFranchise({ id: 'x', oui: { 0: false, 3: true }, mot: 'Merci.' })).toBe('Mes réponses de la semaine :\n• Ai-je prié chaque jour ? Non\n• Ai-je témoigné ? Oui\n\nMerci.');
  });
});

describe('la future compagne', () => {
  it('compte les mois entiers jusqu’au mois visé', () => {
    expect(cibleEnMots('2029-09')).toBe('septembre 2029');
    expect(moisRestants('2031-09', '2030-09-01')).toBe(12);
    expect(moisRestants('2031-09', '2030-09-15')).toBe(11);
    expect([delaiEnMots('2026-12', AUJ), delaiEnMots('2026-11', AUJ), delaiEnMots('2026-10', AUJ)]).toEqual(['dans moins d’un mois', 'c’est ce mois-ci', 'date passée']);
  });
  it('note la page atteinte et les pages du jour', () => {
    const premier = noterPage(null, 12, '2026-11-18');
    expect([premier.page, pagesDuJour(premier, '2026-11-18')]).toEqual([12, 0]);
    const demain = noterPage(noterPage(premier, 13, AUJ), 14, AUJ);
    expect([demain.page, pagesDuJour(demain, AUJ), pagesDuJour(demain, '2026-11-20')]).toEqual([14, 2, 0]);
    expect(noterPage(demain, 250, AUJ).page).toBe(100);
  });
  it('garde les buts du mois et les compte par domaine', () => {
    const but = (id: string, domaine: string, fait?: string): But => ({ id, texte: id, domaine, cree: '2026-10-01', fait });
    const l = [but('a', 'Foyer', '2026-10-05'), but('b', 'Foyer'), but('c', 'Spirituel', AUJ)];
    expect(butsDuMois(l, AUJ).map((b) => b.id)).toEqual(['b', 'c']);
    expect(parDomaine(l)).toEqual([{ domaine: 'Spirituel', faits: 1, total: 1 }, { domaine: 'Foyer', faits: 1, total: 2 }]);
    expect(parDomaine([])).toEqual([]);
  });
  it('propose des idées et des questions par chapitre', () => {
    expect(CHAPITRES.map((c) => c.nom)).toEqual(['Spirituel', 'Habitudes', 'Physique', 'Intellectuel', 'Amoureuse']);
    expect(Object.keys(BUTS)).toEqual(['Spirituel', 'Caractère', 'Finances', 'Foyer', 'Sagesse']);
    for (const c of CHAPITRES) expect(c.questions.length).toBeGreaterThan(2);
  });
});
