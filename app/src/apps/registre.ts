// Les applications de la suite : une seule base de code, une seule mise en production, une icône chacune (spec §20).
// Sans dépendance : lu aussi par vite.config.ts et le service worker.
export interface Appli { id: 'rdqd' | 'priere' | 'lire' | 'compte-rendu' | 'finances' | 'jeuner' | 'donner' | 'papiers' | 'winning' | 'winning-muslim' | 'winning-famille' | 'disciple' | 'actions' | 'servir' | 'perseverer' | 'batir' | 'demander' | 'parler' | 'publier' | 'travailler' | 'creer' | 'ma-bible' | 'retraites' | 'ensemble' | 'donner-a-dieu' | 'winning-luther-ia' | 'assemblee' | 'agents' | 'dormir' | 'aujourdhui'; base: string; nom: string; code: string; description: string }

export const APPLIS: Appli[] = [
  { id: 'aujourdhui', base: '/aujourdhui', nom: 'Aujourd’hui', code: '', description: 'Mes activités du jour, en points' },
  { id: 'rdqd', base: '/rdqd', nom: 'RDQD', code: 'DDEWG', description: 'Ma rencontre dynamique quotidienne avec Dieu' },
  { id: 'priere', base: '/priere', nom: 'Prier', code: 'PA', description: 'Mon temps de prière seul' },
  { id: 'lire', base: '/lire', nom: 'Dévorer', code: 'CL', description: 'Littérature chrétienne' },
  { id: 'compte-rendu', base: '/compte-rendu', nom: 'Compte-rendu', code: '', description: 'Le rapport du jour et de la semaine' },
  { id: 'finances', base: '/finances', nom: 'Finances', code: '', description: 'Mon argent, ma paie, mes objectifs' },
  { id: 'jeuner', base: '/jeuner', nom: 'Jeûner', code: '', description: 'Mes jeûnes et ce que j’y cherche' },
  { id: 'donner', base: '/donner', nom: 'Donner', code: '', description: 'Honorer ceux à qui je dois' },
  { id: 'papiers', base: '/papiers', nom: 'Mes papiers', code: '', description: 'Mes documents et leurs échéances' },
  { id: 'winning', base: '/winning', nom: 'Winning - General', code: '', description: 'Gagner des âmes' },
  { id: 'winning-muslim', base: '/winning-muslim', nom: 'Winning - Muslim', code: '', description: 'Partager l’Évangile avec mes amis musulmans' },
  { id: 'winning-famille', base: '/winning-famille', nom: 'Winning - Family', code: '', description: 'Ma famille pour Christ' },
  { id: 'disciple', base: '/disciple', nom: 'Discipleship', code: '', description: 'Faire des disciples qui en font' },
  { id: 'actions', base: '/actions', nom: 'Actions évangéliques', code: '', description: 'Mes actions évangéliques' },
  { id: 'servir', base: '/servir', nom: 'Winning - EN VRAI', code: '', description: 'Servir Dieu avec EN VRAI' },
  { id: 'perseverer', base: '/perseverer', nom: 'Persévérer', code: '', description: 'La communion fraternelle' },
  { id: 'batir', base: '/batir', nom: 'Bâtir', code: '', description: 'Moi et X' },
  { id: 'demander', base: '/demander', nom: 'Demander', code: '', description: 'Mes applications d’IA' },
  { id: 'parler', base: '/parler', nom: 'Parler', code: '', description: 'Mes proches et mes messageries' },
  { id: 'publier', base: '/publier', nom: 'Publier', code: '', description: 'Mes réseaux, avec une intention' },
  { id: 'travailler', base: '/travailler', nom: 'Travailler', code: '', description: 'Mes outils de travail' },
  { id: 'creer', base: '/creer', nom: 'Créer', code: '', description: 'Mes ateliers' },
  { id: 'ma-bible', base: '/ma-bible', nom: 'Bible', code: '', description: 'Lire la Bible et compter ma lecture' },
  { id: 'retraites', base: '/retraites', nom: 'Retraites', code: '', description: 'Mes retraites avec Dieu' },
  { id: 'ensemble', base: '/ensemble', nom: 'Ensemble', code: 'PWO', description: 'Prier avec d’autres' },
  { id: 'donner-a-dieu', base: '/donner-a-dieu', nom: 'Donner à Dieu', code: 'DON-DIEU', description: 'Ma dîme et mes offrandes' },
  { id: 'winning-luther-ia', base: '/winning-luther-ia', nom: 'Winning - Luther IA', code: '', description: 'Gagner des étudiants avec Luther AI' },
  { id: 'assemblee', base: '/assemblee', nom: 'Assemblée de maison', code: '', description: 'Mon assemblée de maison' },
  { id: 'agents', base: '/agents', nom: 'Agents IA', code: '', description: 'Mes agents de veille et de rappel' },
  { id: 'dormir', base: '/dormir', nom: 'Dormir', code: '', description: 'Me coucher à l’heure et dormir assez' }
];

export const appliDuChemin = (chemin: string): Appli | null => APPLIS.find((a) => chemin === a.base || chemin.startsWith(a.base + '/')) ?? null;
