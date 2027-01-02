// Les gestes du chrono libre (spec §22) : le lancer, toucher un onglet, mettre en pause, dire Amen, enregistrer.
// Le temps est celui du point PA ; les onglets (libre.ts) n'en sont que le détail.
import type { Jour } from '@core/types.ts';
import { nouvelId } from '@core/ids.ts';
import { routeur } from '../../routeur.svelte.ts';
import { maintenantLocal } from '../../data/temps.svelte.ts';
import { abandonnerChrono, ajouterLigne, arreterChrono, bulletins, choixThemes, cocher, commencerChrono, ecrireThemes, etatChrono, jourPriere, noterTemps, reprendreChrono, retirerLigne, secondesChrono, themes } from './magasin.svelte.ts';
import { ajouter, retirer } from './themes.ts';
import { garderLibre, terminer, ui, type Libre } from './etat.svelte.ts';
import { choisir, cleBulletin, detail, figer, momentsPries, relancer } from './libre.ts';
import { faitsDu } from './bulletins.ts';
import { phraseLibre } from './logique.ts';
import { preparerSon } from './son.ts';

export const changerLibre = (c: Partial<Libre>): void => { if (ui.libre) garderLibre({ ...ui.libre, ...c }); };

/** Fait courir le chrono et ses onglets (un temps lancé ailleurs est repris tel quel). */
export function ouvrirLibre(): void {
  const etat = etatChrono();
  if (ui.libre && etat !== 'repos') return;
  if (etat === 'repos') commencerChrono();
  const debut = Math.max(0, Math.floor(maintenantLocal().minutes - secondesChrono() / 60));
  garderLibre({ actif: null, depuis: Date.now(), passe: {}, debut, amen: false, entendu: '', obeir: '', mercis: [], portes: [], coches: [] });
}

/** « Lancer le chrono » (sur un onglet si on en donne un). Une prière guidée ou un temps jamais enregistré passe d'abord. */
export function lancerChrono(onglet: string | null = null): void {
  preparerSon();
  if (ui.priere) { routeur.aller('/priere/seance'); return; }
  if (etatChrono() === 'arret' && !ui.libre) { ui.fin = true; return; }
  ouvrirLibre();
  if (onglet) toucher(onglet);
  else if (ui.libre?.amen) relancerLibre();
  routeur.aller('/priere/chrono');
}

/** Une retraite : le chrono, avec la durée visée (spec §22). */
export function lancerRetraite(minutes: number): void {
  lancerChrono();
  changerLibre({ retraite: minutes });
}

export function relancerLibre(): void {
  if (!ui.libre) return;
  preparerSon();
  if (etatChrono() === 'repos') commencerChrono(); else reprendreChrono();
  garderLibre({ ...relancer(ui.libre, Date.now()), amen: false });
}

/** Toucher un onglet : on y prie (et la pause est finie). */
export function toucher(cle: string): void {
  if (!ui.libre) return;
  if (etatChrono() !== 'cours') relancerLibre();
  garderLibre({ ...choisir(ui.libre!, cle, Date.now()), amen: false });
}

/** Un nouveau thème ; rend sa clé. */
export function nouveauTheme(nom: string): string | null {
  const a = ajouter(choixThemes(), nom, nouvelId());
  if (!a) return null;
  ecrireThemes(a.themes);
  return a.cle;
}

/** Retire un thème. Ses bulletins restent, sans thème ; le temps déjà prié reste compté. */
export function supprimerTheme(cle: string): void {
  ecrireThemes(retirer(choixThemes(), cle));
  const l = ui.libre;
  if (l?.actif === cle) garderLibre({ ...figer(l, Date.now()), actif: null, depuis: l.depuis === null ? null : Date.now() });
}

export function pauserLibre(): void {
  if (!ui.libre) return;
  arreterChrono();
  garderLibre(figer(ui.libre, Date.now()));
}

export function amenLibre(): void {
  pauserLibre();
  changerLibre({ amen: true });
}

export function abandonnerLibre(): void { abandonnerChrono(); garderLibre(null); routeur.aller('/priere'); }

/** « J'ai prié » sur un point de bulletin, pendant le chrono. */
export function cocherPendant(bulletin: string, sujet: string): void {
  const coche = cocher(bulletin, sujet, jourPriere());
  const cle = `${bulletin}:${sujet}`;
  if (ui.libre) changerLibre({ coches: coche ? [...ui.libre.coches.filter((c) => c !== cle), cle] : ui.libre.coches.filter((c) => c !== cle) });
}

export function direMerci(texte: string): void {
  const phrase = phraseLibre(texte);
  if (!phrase || !ui.libre) return;
  const cle = `libre.${nouvelId()}`;
  ajouterLigne(phrase, cle);
  changerLibre({ mercis: [...ui.libre.mercis, cle] });
}

export function retirerMerci(cle: string): void {
  retirerLigne(cle);
  if (ui.libre) changerLibre({ mercis: ui.libre.mercis.filter((c) => c !== cle) });
}

/** Note le temps au point PA, avec son détail ; rend le jour noté, ou null si rien n'a pu l'être. */
export function enregistrerLibre(secondes: number): Jour | null {
  const l = ui.libre;
  if (!l) return null;
  const jour = jourPriere(), maintenant = Date.now();
  const saisie = etatChrono() !== 'repos' && secondes > 0 ? noterTemps(jour, secondes) : undefined;
  if (saisie === null) return null;
  const parOnglet = detail(l, maintenant);
  const pries = bulletins().flatMap((b) => {
    const duBulletin = parOnglet.find((x) => x.cle === cleBulletin(b.id))?.secondes ?? 0;
    const coches = faitsDu(b, jour).filter((s) => l.coches.includes(`${b.id}:${s}`)).length;
    return duBulletin || coches ? [{ id: b.id, titre: b.titre, secondes: duBulletin, pries: coches }] : [];
  });
  const ajoutes = themes().filter((t) => !t.moment).flatMap((t) => {
    const s = parOnglet.find((x) => x.cle === t.cle)?.secondes ?? 0;
    return s ? [{ id: t.cle, nom: t.nom, secondes: s }] : [];
  });
  terminer({ saisie, jour, debut: l.debut, secondes, moments: momentsPries(l, maintenant), mercis: l.mercis.length, demandes: l.portes.length, entendu: l.entendu.trim(), obeir: l.obeir.trim(), bulletins: pries, themes: ajoutes });
  abandonnerChrono();
  garderLibre(null);
  return jour;
}
