// Les projets de lecture (spec §38) sont les sous-projets de Luther Life du projet relié au point BR.
// Rien n'est recopié : on lit leurs mesures, le temps du point et les chapitres notés dans l'application.
import { utcVersLocal } from '@core/dates.ts';
import { metriquesPilotes } from '@core/progression.ts';
import type { Jour } from '@core/types.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { aujourdhui, fuseau } from '../../data/temps.svelte.ts';
import { enMetrique, metriquesDe, sousProjetsDe, valeursDuProjet, valeursDuSousProjet } from '../../data/requetes.ts';
import { pointParCode, tempsParJour } from '../commun/donnees.ts';
import { CODE, lecteur } from './chrono.svelte.ts';
import { lectures } from './journal.ts';
import { luParJour, plusGrand, sorteDe, type ProjetLecture } from './noyau/accueil.ts';

export const projetRelie = () => {
  const id = pointParCode(CODE)?.projet_id;
  return id ? magasin.lignes.projets.find((p) => p.id === id) : undefined;
};

const COMPTABLES = new Set(['temps', 'nombre', 'fois', 'oui_non']);

const ajouter = (m: Map<Jour, number>, jour: Jour, n: number) => m.set(jour, (m.get(jour) ?? 0) + n);
/** Le temps de lecture pas encore écrit compte déjà aujourd'hui. */
function vif(base: Map<Jour, number>): Map<Jour, number> {
  if (lecteur.enAttente) ajouter(base, aujourdhui(), lecteur.enAttente);
  return base;
}
const notes = (valeurs: { cle: string; jour: Jour; valeur: number }[], cle: string): Map<Jour, number> => {
  const t = new Map<Jour, number>();
  for (const v of valeurs) if (v.cle === cle) ajouter(t, v.jour, v.valeur);
  return t;
};

/** Chapitres et temps par jour, toutes sources : la grande carte et le calendrier. */
export function lectureParJour(): { chapitres: Map<Jour, number>; temps: Map<Jour, number> } {
  const projet = projetRelie();
  const rapport = projet ? notes(valeursDuProjet(projet.id), 'nombre:chapitres') : new Map<Jour, number>();
  return { chapitres: plusGrand(rapport, luParJour(lectures())), temps: vif(tempsParJour(CODE)) };
}

export function projetsLecture(): ProjetLecture[] {
  const projet = projetRelie();
  if (!projet) return [];
  const journal = lectures();
  return sousProjetsDe(projet.id)
    .filter((sp) => sp.statut === 'en_cours' || sp.statut === 'a_valider')
    .map((sp) => {
      const metriques = metriquesDe(sp.id);
      const pilotes = new Set(metriquesPilotes(metriques.map(enMetrique), sp.metriques_pilotes, sp.metrique_pilote_id).map((m) => m.id));
      const valeurs = valeursDuSousProjet(sp);
      // Comme Luther Life : sans reprise du passé, rien d'avant la création.
      const depuis = sp.reprise_passe ? '' : utcVersLocal(Date.parse(sp.created_at), fuseau()).jour;
      return {
        id: sp.id, nom: sp.nom, debut: sp.debut, fin: sp.fin,
        mesures: metriques.filter((m) => COMPTABLES.has(m.type)).map((m) => {
          const sorte = sorteDe(m.cle);
          let parJour = notes(valeurs, m.cle);
          if (sorte === 'chapitres' || sorte === 'versets') parJour = plusGrand(parJour, new Map([...luParJour(journal, sorte)].filter(([j]) => j >= depuis)));
          else if (m.cle === 'temps') parJour = vif(parJour);
          return { cle: m.cle, type: m.type, unite: m.unite, periode: m.periode_cible, cible: m.cible == null ? null : Number(m.cible), pilote: pilotes.has(m.id), parJour };
        })
      };
    })
    .sort((a, b) => a.nom.localeCompare(b.nom));
}
