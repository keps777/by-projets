// Ce qu'est un agent (spec §44) : un nom, un thème, une mission, des sources, un rythme, une consigne de vidéo.
// Les huit agents de départ sont écrits ici ; Luther peut changer leur nom, leurs sources et leur consigne (fiche « agents:a:<id> »).
import type { Jour } from '@core/types.ts';

export type IdAgent = 'canada' | 'usa' | 'cameroun' | 'ia' | 'applis' | 'jo2028' | 'godlogic' | 'ztf' | 'wli';
/** Veille : il lit des sources. Rappels : il regarde mes applications et me reprend. */
export type Genre = 'veille' | 'rappels';

export interface Agent {
  id: IdAgent;
  nom: string;
  theme: string;
  /** Une lettre ou deux pour la pastille. */
  sigle: string;
  genre: Genre;
  mission: string;
  /** Adresses à coller dans NotebookLM (sites, chaînes YouTube). */
  sources: string[];
  /** Tous les combien de jours une veille est attendue. */
  rythme: number;
  /** La consigne de la vidéo, collée dans NotebookLM (Studio, Vidéo, personnaliser). */
  consigne: string;
  /** Le notebook de l'agent, une fois créé (on le garde d'une fois sur l'autre). */
  notebook: string;
  /** L'application de la suite à laquelle l'agent est relié. */
  lie?: string;
}

const SIMPLE = 'Explique chaque point en mots simples : ce que ça veut dire, puis ce que ça implique concrètement pour moi. Pas de jargon sans explication.';

export const AGENTS: Agent[] = [
  { id: 'canada', nom: 'Ti-Jean', theme: 'Le Canada', sigle: 'TJ', genre: 'veille', rythme: 7,
    mission: 'Ce qui change au Canada et au Québec : immigration et études, emploi, logement, argent, grandes décisions.',
    sources: ['https://www.canada.ca/fr/immigration-refugies-citoyennete.html', 'https://www.quebec.ca/nouvelles', 'https://ici.radio-canada.ca/'],
    consigne: `Fais une vidéo explicative en français (Canada) sur ce qui a changé au Canada et au Québec cette semaine. ${SIMPLE} Termine par les deux choses à surveiller.`, notebook: '' },
  { id: 'usa', nom: 'Sam', theme: 'Les États-Unis', sigle: 'S', genre: 'veille', rythme: 7,
    mission: 'Ce qui bouge aux États-Unis et touche le monde : politique, économie, technologie, visas et études.',
    sources: ['https://www.whitehouse.gov/news/', 'https://www.reuters.com/world/us/', 'https://travel.state.gov/'],
    consigne: `Fais une vidéo explicative en français (Canada) sur ce qui a bougé aux États-Unis cette semaine. ${SIMPLE} Dis aussi l'effet possible pour le Canada et l'Afrique.`, notebook: '' },
  { id: 'cameroun', nom: 'Essomba', theme: 'Le Cameroun', sigle: 'E', genre: 'veille', rythme: 7,
    mission: 'Le pays : vie publique, économie, éducation, jeunesse, Église. Ce qui compte pour quelqu’un qui le porte de loin.',
    sources: ['https://www.cameroon-tribune.cm/', 'https://www.prc.cm/', 'https://www.journalducameroun.com/'],
    consigne: `Fais une vidéo explicative en français sur ce qui s'est passé au Cameroun cette semaine. ${SIMPLE} Termine par un sujet de prière pour le pays.`, notebook: '' },
  { id: 'ia', nom: 'Turing', theme: 'L’intelligence artificielle', sigle: 'T', genre: 'veille', rythme: 3,
    mission: 'Les nouveautés de l’IA, en profondeur : modèles, outils, usages pour les étudiants, ce qu’il faut savoir maîtriser.',
    sources: ['https://www.anthropic.com/news', 'https://openai.com/news/', 'https://blog.google/technology/ai/', 'https://huggingface.co/papers'],
    consigne: `Fais une vidéo explicative en français (Canada) sur les nouveautés de l'IA des trois derniers jours, en profondeur. ${SIMPLE} Pour chaque outil, dis comment un étudiant peut s'en servir dès demain.`, notebook: '' },
  { id: 'applis', nom: 'Nathan', theme: 'Mes applications', sigle: 'N', genre: 'rappels', rythme: 1,
    mission: 'Il regarde mes applications chaque jour et me reprend quand je laisse tomber ce que j’ai décidé de faire pour Dieu.',
    sources: [],
    consigne: `Fais une courte vidéo en français (Canada) qui me reprend avec fermeté et amour sur les applications que j'ai laissées de côté. Donne pour chacune la raison de m'y remettre et un verset. Pas de honte, mais pas de mollesse.`, notebook: '' },
  { id: 'jo2028', nom: 'Olympe', theme: 'Les JO 2028', sigle: 'O', genre: 'veille', rythme: 14,
    mission: 'Los Angeles 2028 (14 au 30 juillet) : dates, billets, sports, qualifications, ce qu’il faut préparer à l’avance.',
    sources: ['https://la28.org/', 'https://www.olympics.com/fr/'],
    consigne: `Fais une vidéo explicative en français (Canada) sur les nouvelles des Jeux olympiques de Los Angeles 2028. ${SIMPLE} Termine par ce que je dois préparer maintenant si je veux y aller.`, notebook: '' },
  { id: 'godlogic', nom: 'Logos', theme: 'GodLogic sur YouTube', sigle: 'L', genre: 'veille', rythme: 7,
    mission: 'Les nouvelles vidéos de GodLogic Apologetics : les arguments, les réponses aux objections, comment s’en servir pour témoigner.',
    sources: ['https://www.youtube.com/@godlogicapologetics/videos'],
    consigne: `Fais une vidéo explicative en français (Canada) à partir des vidéos de GodLogic. Résume chaque argument, la question posée et la réponse donnée, en mots simples. Termine par une phrase que je peux reprendre dans une conversation avec un ami musulman.`, notebook: '' },
  { id: 'ztf', nom: 'Timothée', theme: 'Les enseignements du Fr TA', sigle: 'Ti', genre: 'veille', rythme: 7,
    mission: 'Les enseignements du Fr TA sur la chaîne ZTF Ministry : le message, les versets, ce que je dois mettre en pratique.',
    sources: [],
    consigne: `Fais une vidéo explicative en français à partir des enseignements du Fr TA. Pour chaque enseignement : le message central, les versets, et ce que je dois mettre en pratique cette semaine.`, notebook: '' },
  { id: 'wli', nom: 'Écho', theme: 'Luther AI : contenus et buzz', sigle: 'É', genre: 'veille', rythme: 3, lie: 'winning-luther-ia',
    mission: 'Relié à Winning - Luther IA : des idées de contenu pour mes vidéos et LinkedIn, ce qui fait le buzz dans l’IA, et ce que les gens font de waouh avec l’IA sur les réseaux : ce qui captive beaucoup de monde, et aussi ce qui sert aux entrepreneurs et au monde du travail.',
    sources: ['https://www.producthunt.com/', 'https://theresanaiforthat.com/', 'https://news.ycombinator.com/'],
    consigne: `Fais une vidéo explicative en français (Canada) pour un créateur de contenu sur l'IA qui parle aux étudiants et aux entrepreneurs. Trois parties : ce qui fait le buzz dans l'IA, les usages waouh vus sur les réseaux, ceux qui captivent beaucoup de monde et aussi ceux qui servent aux entrepreneurs et au monde du travail (et pourquoi ils marchent), puis des idées de vidéos à tourner cette semaine. ${SIMPLE}`, notebook: '' }
];
/** Les sections attendues dans la veille d'Écho. */
export const SECTIONS_ECHO = ['Propositions de contenu', 'En buzz dans l’IA', 'Waouh sur les réseaux'];
export const IDS = AGENTS.map((a) => a.id);
export const agentDeBase = (id: string): Agent | undefined => AGENTS.find((a) => a.id === id);

/** Un point de la veille. */
export interface Point { titre: string; clair: string; implique: string; source: string; /** La section (« # … ») où il est rangé. */ rubrique?: string }
/** Une veille collée dans la zone de l'agent. */
export type Publie = { geste: 'video' | 'linkedin'; jour: Jour };
export interface Edition { id: string; agent: IdAgent; jour: Jour; points: Point[]; lue: boolean; /** Idées publiées, par rang du point (Écho, cochées aussi dans Winning - Luther IA). */ publies?: Record<number, Publie> }
/** Un épisode vidéo fait avec NotebookLM, rangé dans la zone. */
export interface Episode { id: string; agent: IdAgent; jour: Jour; titre: string; media: string | null; lien: string; vu: boolean }

/** Ce que Luther peut changer d'un agent. */
export type Reglage = Pick<Agent, 'nom' | 'sources' | 'consigne' | 'notebook'> & { rythme?: number };
