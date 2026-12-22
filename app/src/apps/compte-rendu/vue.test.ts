import { describe, expect, it } from 'vitest';
import { bandeEnvois, commeSurWhatsApp, enGrille, initiale, placesRonde, recordEnvois, serieEnvois, titreSemaine, valeurCourte } from './vue.ts';

describe('valeur d’un rond', () => {
  it('garde le fait, et l’attendu seulement pour les comptes', () => {
    expect(valeurCourte([{ type: 'temps', fait: 4500, attendu: 7200 }])).toBe('1h15');
    expect(valeurCourte([{ type: 'nombre', unite: 'chapitres', fait: 4, attendu: 7 }])).toBe('4/7');
    expect(valeurCourte([{ type: 'fois', fait: 0 }])).toBe('0');
    expect(valeurCourte([{ type: 'oui_non', fait: 1 }])).toBe('oui');
    expect(valeurCourte([{ type: 'reference', fait: null, texte: '' }])).toBe('—');
    expect(valeurCourte([])).toBe('—');
  });
  it('nomme le destinataire par son initiale, sinon le nombre de points', () => {
    expect(initiale('mentor', 3)).toBe('M');
    expect(initiale(undefined, 3)).toBe('3');
  });
});

describe('série des envois', () => {
  const envoyes = new Set(['2026-12-21', '2026-12-20', '2026-12-19', '2026-12-10', '2026-12-09', '2026-12-08', '2026-12-07']);
  it('ne casse pas sur la journée en cours, et compte aujourd’hui une fois parti', () => {
    expect(serieEnvois(envoyes, '2026-12-22', '2026-12-01')).toBe(3);
    expect(serieEnvois(new Set([...envoyes, '2026-12-22']), '2026-12-22', '2026-12-01')).toBe(4);
    expect(serieEnvois(envoyes, '2026-12-23', '2026-12-01')).toBe(0);
  });
  it('retient le record', () => {
    expect(recordEnvois(envoyes)).toBe(4);
    expect(recordEnvois(new Set())).toBe(0);
  });
  it('dresse la bande des derniers jours', () => {
    expect(bandeEnvois(envoyes, '2026-12-22', '2026-12-21', 4).map((j) => j.etat)).toEqual(['envoye', 'envoye', 'envoye', 'manque']);
    expect(bandeEnvois(new Set(), '2026-12-22', '2026-12-22', 2).map((j) => j.etat)).toEqual(['avant', 'manque']);
  });
});

describe('affichage', () => {
  it('lit les marques de WhatsApp', () => {
    const [titre, puce, livre] = commeSurWhatsApp('*_Croisade_* (40 jours)\n* Day : 1/40\n   • _Un livre_ (ZTF) : a_b');
    expect(titre).toEqual([{ t: 'Croisade', gras: true, italique: true }, { t: ' (40 jours)', gras: false, italique: false }]);
    expect(puce.map((m) => m.t).join('')).toBe('• Day : 1/40');
    expect(livre).toContainEqual({ t: 'Un livre', gras: false, italique: true });
    expect(livre.at(-1)!.t).toBe(' (ZTF) : a_b');
  });
  it('nomme la semaine', () => {
    expect(titreSemaine('2026-12-14')).toBe('Semaine du 14 au 20 décembre');
    expect(titreSemaine('2026-09-28')).toMatch(/^Semaine du 28 sept\.? au 4 oct\.?$/);
  });
  it('passe en grille quand les codes ne tiennent plus en ronde', () => {
    expect(enGrille(['DDEWG', 'PA', 'BR', 'CL', 'PWO', 'EVANG'])).toBe(false);
    expect(enGrille(Array.from({ length: 12 }, (_, i) => `P${i}`))).toBe(true);
    expect(placesRonde(4)[0]).toMatchObject({ x: 196, y: 57, taille: 96 });
  });
});
