// Les applications de la suite : une seule base de code, une seule mise en production, une icône chacune (spec §20).
// Sans dépendance : lu aussi par vite.config.ts et le service worker.
export interface Appli { id: 'rdqd' | 'priere' | 'lire' | 'compte-rendu'; base: string; nom: string; code: string; description: string }

export const APPLIS: Appli[] = [
  { id: 'rdqd', base: '/rdqd', nom: 'RDQD', code: 'DDEWG', description: 'Ma rencontre dynamique quotidienne avec Dieu' },
  { id: 'priere', base: '/priere', nom: 'Prier', code: 'PA', description: 'Mon temps de prière seul' },
  { id: 'lire', base: '/lire', nom: 'Dévorer', code: 'CL', description: 'Littérature chrétienne' },
  { id: 'compte-rendu', base: '/compte-rendu', nom: 'Compte-rendu', code: '', description: 'Le rapport du jour et de la semaine' }
];

export const appliDuChemin = (chemin: string): Appli | null => APPLIS.find((a) => chemin === a.base || chemin.startsWith(a.base + '/')) ?? null;
