// RDQD (spec §21) : la rencontre en cours (sur l'appareil, écrite à chaque frappe), le cahier et les projets (fiches synchronisées).
import type { Jour } from '@core/types.ts';
import { nouvelId, idSaisieValeur } from '@core/ids.ts';
import { ajouterJours, utcVersLocal } from '@core/dates.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { chronos } from '../../data/chronos.svelte.ts';
import { aujourdhui, fuseau } from '../../data/temps.svelte.ts';
import { ajouterObeissance, obeissancesDuJour } from '../../data/actions/obeissances.ts';
import { VERSIONS, positionRetenue } from '../../data/actions/bible.ts';
import { PREFIXES, ecrireFiche, enregistrerTemps, fiches, pointParCode, supprimerFiche, tempsParJour } from '../commun/donnees.ts';
import type { Brouillon, Lieu, Rencontre } from './modele.ts';
import { ajouterPoint, nettoyerBlocs } from './modele.ts';
import { SILENCE_MAX_MS, finRetenue, repriseDe, type Projet } from './suite.ts';
import type { Lu } from './texte.ts';
import { supprimerNote } from '../../data/actions/notes.ts';
import { ajouterPageRdqd, modifierPageRdqd } from './cahier-ll.ts';
import { pageHtml, pointsNumerotes } from './liste.ts';
import { dateCourte, ligneHeures } from './texte.ts';
import { titreRefs, type Etape } from './modele.ts';

/** Le temps de chaque étape, celle qui est ouverte comprise. */
export const passeDe = (b: Brouillon, maintenant: number): number[] =>
  Array.from({ length: 5 }, (_, i) => (b.passe?.[i] ?? 0) + (i === b.etape ? Math.max(0, maintenant - (b.depuis ?? b.debut)) : 0));

export const CODE = 'DDEWG';
const CLE = 'luther-life:rdqd:encours', CLE_VERSION = 'luther-life:rdqd:version';
const RENCONTRE = `${PREFIXES.rdqd}r:`, PROJET = `${PREFIXES.rdqd}p:`;

const lireStock = (k: string): string | null => { try { return localStorage.getItem(k); } catch { return null; } };

export function versionChoisie(): string {
  const v = lireStock(CLE_VERSION) ?? positionRetenue().v;
  return VERSIONS.some((x) => x.id === v) ? v : 'darby';
}
export const retenirVersion = (v: string): void => { try { localStorage.setItem(CLE_VERSION, v); } catch { /* ignoré */ } };

function lireBrouillon(): Brouillon | null {
  try { const b = JSON.parse(lireStock(CLE) ?? 'null') as Brouillon | null; return b && b.id && typeof b.debut === 'number' && Array.isArray(b.blocs) && b.lecture ? b : null; } catch { return null; }
}

class EnCours {
  b = $state.raw<Brouillon | null>(lireBrouillon());

  /** Écrit tout de suite sur l'appareil : rien ne se perd si l'app est fermée. */
  poser(b: Brouillon | null): void {
    this.b = b;
    try { if (b) localStorage.setItem(CLE, JSON.stringify(b)); else localStorage.removeItem(CLE); } catch { /* stockage indisponible */ }
  }

  changer(patch: Partial<Brouillon>): void {
    const b = this.b;
    if (!b) return;
    const maintenant = Date.now();
    // Reprise après des heures de silence (rencontre laissée ouverte) : ce trou n'est pas compté.
    const trou = maintenant - b.activite > SILENCE_MAX_MS ? maintenant - b.activite : 0;
    this.poser({ ...b, debut: b.debut + trou, ...(b.depuis ? { depuis: b.depuis + trou } : {}), ...patch, activite: maintenant });
  }

  /** Ouvre une étape de la liste : le temps de l'étape quittée est mis de côté. */
  allerEtape(etape: Etape): void {
    const b = this.b;
    if (!b || b.etape === etape) return;
    this.poserSaisie();
    this.changer({ etape, passe: passeDe(this.b!, Date.now()), depuis: Date.now() });
  }

  demarrer(o: { lieu: Lieu; projet?: string | null; objectif?: number | null; etape?: 0 | 1 }): void {
    if (this.b) return;
    const maintenant = Date.now();
    // Le même chrono que la case « Jour » des rapports de Luther Life, pour n'avoir qu'un temps.
    let chrono = pointParCode(CODE)?.id ?? null, chronoAMoi = false, debut = maintenant;
    if (chrono) {
      const s = chronos.sessions[chrono];
      if (!s) { chronos.demarrer(chrono, maintenant); chronoAMoi = true; }
      else if (s.fin == null && maintenant - s.debut < SILENCE_MAX_MS) debut = s.debut;
      else chrono = null;
    }
    this.poser({
      id: nouvelId(), jour: aujourdhui(), debut, activite: maintenant, etape: o.etape ?? 0, depuis: debut, objectif: o.objectif ?? null, version: versionChoisie(),
      lecture: o.lieu, blocs: [], saisie: { bloc: '', texte: '', genre: 'point' }, priere: '', pries: [], pas: '', quand: 'aujourdhui', projet: o.projet ?? null, chrono, chronoAMoi
    });
  }

  /** Transforme le texte en cours de frappe en point. */
  poserSaisie(): void {
    const b = this.b;
    if (!b || !b.saisie.texte.trim()) return;
    this.changer({ blocs: ajouterPoint(b.blocs, b.saisie.bloc, b.saisie.texte, b.saisie.genre, nouvelId(), !!b.saisie.cle), saisie: { ...b.saisie, texte: '', cle: false } });
  }

  /** Oublie la rencontre sans rien enregistrer. */
  abandonner(): void {
    const b = this.b;
    if (b?.chrono && b.chronoAMoi) chronos.oublier(b.chrono);
    this.poser(null);
  }

  /** « Amen » : le temps et la fois vont au rapport, la rencontre au cahier, le pas aux obéissances. */
  terminer(maintenant = Date.now()): { rencontre: Rencontre; oubliee: boolean } | null {
    const avant = this.b;
    if (!avant) return null;
    // Les heures se lisent avant de ranger le texte en cours, qui compte comme une action.
    const { debut: depart, activite } = avant;
    this.poserSaisie();
    const b = { ...this.b!, debut: depart };
    const s = b.chrono ? chronos.sessions[b.chrono] : undefined;
    const { fin, oubliee } = s?.fin != null ? { fin: s.fin, oubliee: false } : finRetenue(activite, maintenant);
    const secondes = Math.max(0, Math.round((fin - b.debut) / 1000));
    // Chrono déjà validé depuis Luther Life pendant la rencontre : le temps est compté, on n'ajoute que la fois.
    const dejaCompte = !!b.chrono && !s;
    const saisie = enregistrerTemps(CODE, b.jour, dejaCompte ? 0 : secondes, [{ cle: 'fois', type: 'fois', num: 1 }]);
    const pas = b.pas.trim();
    let pasJour: Jour | null = null, obeissance: string | null = null;
    if (pas) {
      pasJour = b.quand === 'demain' ? ajouterJours(aujourdhui(), 1) : aujourdhui();
      ajouterObeissance(pasJour, pas, false);
      obeissance = obeissancesDuJour(pasJour).filter((o) => o.texte === pas).at(-1)?.id ?? null;
    }
    const blocs = b.blocs.map((x) => ({ ...x, points: x.points.filter((q) => q.t.trim()) }));
    const prieres = b.prieres ?? {};
    const priere = pointsNumerotes(blocs).filter((q) => prieres[q.id]?.trim()).map((q) => `${q.n}. ${prieres[q.id].trim()}`).join('\n');
    const heures = ligneHeures({ debut: utcVersLocal(b.debut, fuseau()).minutes, fin: utcVersLocal(fin, fuseau()).minutes, secondes });
    const titre = b.titre?.trim() || `RDQD du ${dateCourte(b.jour)}`;
    const attente = b.attente?.trim() ?? '';
    const note = ajouterPageRdqd(pageHtml({ titre, heures, attente, blocs, prieres, pas }), b.jour);
    const rencontre: Rencontre = {
      id: b.id, jour: b.jour, debut: utcVersLocal(b.debut, fuseau()).minutes, fin: utcVersLocal(fin, fuseau()).minutes, secondes,
      blocs, libre: attente, priere: priere || b.priere.trim(), pas, pasJour, obeissance, projet: b.projet, saisie, reprise: repriseDe(blocs, b.lecture), source: 'app', note, titre
    };
    enregistrer(rencontre);
    if (b.chrono) chronos.oublier(b.chrono);
    this.poser(null);
    return { rencontre, oubliee };
  }
}
export const enCours = new EnCours();

// ---- cahier

export const rencontres = (): Rencontre[] => fiches<Rencontre>(RENCONTRE).map((f) => f.valeur).filter((r) => r && r.id && Array.isArray(r.blocs));
export const rencontre = (id: string): Rencontre | undefined => rencontres().find((r) => r.id === id);
export const enregistrer = (r: Rencontre): void => ecrireFiche(RENCONTRE + r.id, r);

/** Retire la rencontre du cahier et, avec elle, son temps et sa fois du rapport. */
export function supprimer(r: Rencontre): void {
  supprimerFiche(RENCONTRE + r.id);
  if (r.note) supprimerNote(r.note);
  if (!r.saisie) return;
  magasin.supprimer('saisie_valeurs', magasin.lignes.saisie_valeurs.filter((v) => v.saisie_id === r.saisie).map((v) => v.id));
  magasin.supprimer('saisies', r.saisie);
}

/** Corrige les heures ; le temps du rapport suit. */
export function corrigerHeures(r: Rencontre, debut: number, fin: number): Rencontre {
  const suite = { ...r, debut, fin, secondes: ((fin - debut + 1440) % 1440) * 60 };
  // La ligne des heures de la page suit aussi.
  const page = r.note ? magasin.trouver('notes', r.note) : undefined;
  const avant = ligneHeures(r), apresH = ligneHeures(suite);
  if (page?.contenu && avant && page.contenu.includes(avant)) modifierPageRdqd(page.id, page.contenu.replace(avant, apresH));
  enregistrer(suite);
  const id = r.saisie ? idSaisieValeur(r.saisie, 'temps') : null;
  if (id && magasin.trouver('saisie_valeurs', id)) magasin.ecrire('saisie_valeurs', { id, valeur_num: suite.secondes });
  return suite;
}

/** Range au cahier une méditation collée ; `compter` ajoute son temps au rapport. */
export function importer(lu: Lu, compter: boolean): Rencontre {
  const jour = lu.jour ?? aujourdhui();
  const dernier = lu.blocs.at(-1);
  const rencontre: Rencontre = {
    id: nouvelId(), jour, debut: lu.debut, fin: lu.fin, secondes: lu.secondes, blocs: lu.blocs, libre: lu.libre, priere: '', pas: '', pasJour: null, obeissance: null, projet: null,
    saisie: compter ? enregistrerTemps(CODE, jour, lu.secondes, [{ cle: 'fois', type: 'fois', num: 1 }]) : null,
    reprise: dernier ? repriseDe(lu.blocs, { l: dernier.l, c: dernier.c, v: 1 }) : null, source: 'colle'
  };
  rencontre.note = ajouterPageRdqd(pageHtml({ titre: titreRefs(lu.blocs) || `RDQD du ${dateCourte(jour)}`, heures: ligneHeures(rencontre), attente: '', libre: lu.libre, blocs: lu.blocs, prieres: {}, pas: '' }), jour);
  enregistrer(rencontre);
  return rencontre;
}

/** Jours où il y a eu une rencontre : dans le cahier, ou un temps au point du rapport. */
export function joursFaits(rs: Rencontre[]): Set<Jour> {
  return new Set([...rs.map((r) => r.jour), ...[...tempsParJour(CODE)].filter(([, s]) => s > 0).map(([j]) => j)]);
}
export const secondesDuJour = (j: Jour): number => tempsParJour(CODE).get(j) ?? 0;

// ---- projets

export const projets = (): Projet[] => fiches<Projet>(PROJET).map((f) => f.valeur).filter((p) => p && p.id && p.nom);
export const enregistrerProjet = (p: Projet): void => ecrireFiche(PROJET + p.id, p);
export const supprimerProjet = (id: string): void => supprimerFiche(PROJET + id);
