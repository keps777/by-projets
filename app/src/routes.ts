// Table des routes : chaque écran est chargé à la demande (découpage du code).
import type { Component } from 'svelte';

export interface Route {
  motif: string;
  /** Écran accessible sans être connecté. */
  public?: boolean;
  /** Le motif couvre aussi tout ce qui le suit (une application de la suite gère ses sous-chemins ; `params.reste`). */
  prefixe?: boolean;
  charger: () => Promise<{ default: Component<any> }>;
}

export const ROUTES: Route[] = [
  { motif: '/', charger: () => import('./screens/fil/Fil.svelte') },
  { motif: '/action-rapide', charger: () => import('./screens/fil/ActionRapide.svelte') },
  { motif: '/focus', charger: () => import('./screens/fil/Focus.svelte') },
  { motif: '/semaine', charger: () => import('./screens/fil/Semaine.svelte') },
  { motif: '/mois', charger: () => import('./screens/fil/Mois.svelte') },
  { motif: '/recherche', charger: () => import('./screens/fil/Recherche.svelte') },
  { motif: '/tache/nouvelle', charger: () => import('./screens/fil/NouvelleTache.svelte') },
  { motif: '/tache/:id', charger: () => import('./screens/fil/NouvelleTache.svelte') },
  { motif: '/aujourdhui', prefixe: true, charger: () => import('./apps/aujourdhui/Aujourdhui.svelte') },
  { motif: '/rdqd', prefixe: true, charger: () => import('./apps/rdqd/Rdqd.svelte') },
  { motif: '/priere', prefixe: true, charger: () => import('./apps/priere/Priere.svelte') },
  { motif: '/lire', prefixe: true, charger: () => import('./apps/lire/Lire.svelte') },
  { motif: '/compte-rendu', prefixe: true, charger: () => import('./apps/compte-rendu/CompteRendu.svelte') },
  { motif: '/finances', prefixe: true, charger: () => import('./apps/finances/Finances.svelte') },
  { motif: '/jeuner', prefixe: true, charger: () => import('./apps/jeuner/Jeuner.svelte') },
  { motif: '/dormir', prefixe: true, charger: () => import('./apps/dormir/Dormir.svelte') },
  { motif: '/donner', prefixe: true, charger: () => import('./apps/donner/Donner.svelte') },
  { motif: '/papiers', prefixe: true, charger: () => import('./apps/papiers/Papiers.svelte') },
  { motif: '/winning', prefixe: true, charger: () => import('./apps/winning/Winning.svelte') },
  { motif: '/winning-muslim', prefixe: true, charger: () => import('./apps/winning-muslim/WinningMuslim.svelte') },
  { motif: '/winning-famille', prefixe: true, charger: () => import('./apps/winning-famille/WinningFamille.svelte') },
  { motif: '/disciple', prefixe: true, charger: () => import('./apps/disciple/Disciple.svelte') },
  { motif: '/actions', prefixe: true, charger: () => import('./apps/actions/Actions.svelte') },
  { motif: '/servir', prefixe: true, charger: () => import('./apps/servir/Servir.svelte') },
  { motif: '/perseverer', prefixe: true, charger: () => import('./apps/perseverer/Perseverer.svelte') },
  { motif: '/batir', prefixe: true, charger: () => import('./apps/batir/Batir.svelte') },
  { motif: '/demander', prefixe: true, charger: () => import('./apps/demander/Demander.svelte') },
  { motif: '/parler', prefixe: true, charger: () => import('./apps/parler/Parler.svelte') },
  { motif: '/publier', prefixe: true, charger: () => import('./apps/publier/Publier.svelte') },
  { motif: '/travailler', prefixe: true, charger: () => import('./apps/travailler/Travailler.svelte') },
  { motif: '/creer', prefixe: true, charger: () => import('./apps/creer/Creer.svelte') },
  { motif: '/ma-bible', prefixe: true, charger: () => import('./apps/ma-bible/MaBible.svelte') },
  { motif: '/retraites', prefixe: true, charger: () => import('./apps/retraites/Retraites.svelte') },
  { motif: '/ensemble', prefixe: true, charger: () => import('./apps/ensemble/Ensemble.svelte') },
  { motif: '/donner-a-dieu', prefixe: true, charger: () => import('./apps/donner-a-dieu/DonnerADieu.svelte') },
  { motif: '/winning-luther-ia', prefixe: true, charger: () => import('./apps/winning-luther-ia/WinningLutherIA.svelte') },
  { motif: '/assemblee', prefixe: true, charger: () => import('./apps/assemblee/Assemblee.svelte') },
  { motif: '/agents', prefixe: true, charger: () => import('./apps/agents/Agents.svelte') },
  { motif: '/apps', charger: () => import('./screens/apps/Apps.svelte') },
  { motif: '/bible', charger: () => import('./screens/bible/Bible.svelte') },
  { motif: '/carnet', charger: () => import('./screens/carnet/Bibliotheque.svelte') },
  { motif: '/projets', charger: () => import('./screens/projets/Projets.svelte') },
  { motif: '/projets/nouveau-sous-projet', charger: () => import('./screens/projets/NouveauSousProjet.svelte') },
  { motif: '/projets/sous-projet/:id', charger: () => import('./screens/projets/SousProjet.svelte') },
  { motif: '/rapports', charger: () => import('./screens/rapports/Rapports.svelte') },
  { motif: '/rapports/export', charger: () => import('./screens/rapports/Export.svelte') },
  { motif: '/rapports/archives', charger: () => import('./screens/rapports/Archives.svelte') },
  { motif: '/archive', charger: () => import('./screens/archive/Archive.svelte') },
  { motif: '/reglages', charger: () => import('./screens/reglages/Reglages.svelte') },
  { motif: '/connexion', public: true, charger: () => import('./screens/accueil/Connexion.svelte') },
  { motif: '/installer', charger: () => import('./screens/accueil/Installer.svelte') },
  { motif: '/autoriser-notifications', charger: () => import('./screens/accueil/AutoriserNotifications.svelte') }
];

export interface Correspondance { route: Route; params: Record<string, string> }

export function trouverRoute(chemin: string): Correspondance | null {
  const norm = chemin.length > 1 ? chemin.replace(/\/+$/, '') : chemin;
  const segs = norm.split('/');
  for (const route of ROUTES) {
    if (route.prefixe) {
      if (norm === route.motif || norm.startsWith(route.motif + '/')) return { route, params: { reste: norm.slice(route.motif.length + 1) } };
      continue;
    }
    const m = route.motif.split('/');
    if (m.length !== segs.length) continue;
    const params: Record<string, string> = {};
    if (m.every((s, i) => (s.startsWith(':') ? ((params[s.slice(1)] = decodeURIComponent(segs[i])), true) : s === segs[i]))) return { route, params };
  }
  return null;
}
