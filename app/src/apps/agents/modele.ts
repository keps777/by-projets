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
  /** La consigne du podcast audio, collée dans NotebookLM ; vide : celle de prompts.ts. */
  consigne: string;
  /** Le notebook de l'agent, une fois créé (on le garde d'une fois sur l'autre). */
  notebook: string;
  /** L'application de la suite à laquelle l'agent est relié. */
  lie?: string;
}

export const AGENTS: Agent[] = [
  { id: 'canada', nom: 'Kanata', theme: 'Le Canada', sigle: 'K', genre: 'veille', rythme: 7,
    mission: 'Ce qui change au Canada et au Québec : immigration et études, emploi, logement, argent, grandes décisions.',
    sources: ['https://www.canada.ca/fr/immigration-refugies-citoyennete.html', 'https://www.quebec.ca/nouvelles', 'https://ici.radio-canada.ca/'],
    consigne: '', notebook: '' },
  { id: 'usa', nom: 'Amerigo', theme: 'Les États-Unis', sigle: 'A', genre: 'veille', rythme: 7,
    mission: 'Ce qui bouge aux États-Unis et touche le monde : politique, économie, technologie, visas et études.',
    sources: ['https://www.whitehouse.gov/news/', 'https://www.reuters.com/world/us/', 'https://travel.state.gov/'],
    consigne: '', notebook: '' },
  { id: 'cameroun', nom: 'Kamer', theme: 'Le Cameroun', sigle: 'Km', genre: 'veille', rythme: 7,
    mission: 'Le pays : vie publique, économie, éducation, jeunesse, Église. Ce qui compte pour quelqu’un qui le porte de loin.',
    sources: ['https://www.cameroon-tribune.cm/', 'https://www.prc.cm/', 'https://www.journalducameroun.com/'],
    consigne: '', notebook: '' },
  { id: 'ia', nom: 'IAlpha', theme: 'L’intelligence artificielle', sigle: 'IA', genre: 'veille', rythme: 3,
    mission: 'Les nouveautés de l’IA, en profondeur : modèles, outils, usages pour les étudiants, ce qu’il faut savoir maîtriser.',
    sources: ['https://www.anthropic.com/news', 'https://openai.com/news/', 'https://blog.google/technology/ai/', 'https://huggingface.co/papers'],
    consigne: '', notebook: '' },
  { id: 'applis', nom: 'Appius', theme: 'Mes applications', sigle: 'Ap', genre: 'rappels', rythme: 1,
    mission: 'Il regarde mes applications chaque jour et me reprend quand je laisse tomber ce que j’ai décidé de faire pour Dieu.',
    sources: [],
    consigne: '', notebook: '' },
  { id: 'jo2028', nom: 'Olympe', theme: 'Les JO 2028', sigle: 'O', genre: 'veille', rythme: 14,
    mission: 'Los Angeles 2028 (14 au 30 juillet) : dates, billets, sports, qualifications, ce qu’il faut préparer à l’avance.',
    sources: ['https://la28.org/', 'https://www.olympics.com/fr/'],
    consigne: '', notebook: '' },
  { id: 'godlogic', nom: 'Apollos', theme: 'GodLogic sur YouTube', sigle: 'Al', genre: 'veille', rythme: 7,
    mission: 'Les nouvelles vidéos de GodLogic Apologetics : les arguments, les réponses aux objections, comment s’en servir pour témoigner.',
    sources: ['https://www.youtube.com/@godlogicapologetics/videos'],
    consigne: '', notebook: '' },
  { id: 'ztf', nom: 'Théo', theme: 'Les enseignements du Fr TA', sigle: 'Th', genre: 'veille', rythme: 7,
    mission: 'Les enseignements de Frère Théodore Andoseh (Fr TA) sur ZTF Ministry : le message, les versets, ce que je dois mettre en pratique.',
    sources: ['https://soundcloud.com/rvcast', 'https://podcasts.apple.com/podcast/id1178781292', 'https://articles4revival.com/category/video/yt-channel-ztfministry/'],
    consigne: '', notebook: '' },
  { id: 'wli', nom: 'MentorIA', theme: 'Luther AI : contenus et buzz', sigle: 'MI', genre: 'veille', rythme: 3, lie: 'winning-luther-ia',
    mission: 'Relié à Winning - Luther IA : des idées de contenu pour mes vidéos et LinkedIn, ce qui fait le buzz dans l’IA, et ce que les gens font de waouh avec l’IA sur les réseaux : ce qui captive beaucoup de monde, et aussi ce qui sert aux entrepreneurs et au monde du travail.',
    sources: ['https://www.producthunt.com/', 'https://theresanaiforthat.com/', 'https://news.ycombinator.com/'],
    consigne: '', notebook: '' }
];
/** Les sections attendues dans la veille de MentorIA. */
export const SECTIONS_ECHO = ['Propositions de contenu', 'En buzz dans l’IA', 'Waouh sur les réseaux'];
export const IDS = AGENTS.map((a) => a.id);
export const agentDeBase = (id: string): Agent | undefined => AGENTS.find((a) => a.id === id);

/** Un point de la veille. */
export interface Point { titre: string; clair: string; implique: string; source: string; /** La section (« # … ») où il est rangé. */ rubrique?: string }
/** Une veille collée dans la zone de l'agent. */
export type Publie = { geste: 'video' | 'linkedin'; jour: Jour };
export interface Edition { id: string; agent: IdAgent; jour: Jour; points: Point[]; lue: boolean; /** Idées publiées, par rang du point (MentorIA, cochées aussi dans Winning - Luther IA). */ publies?: Record<number, Publie> }
/** Un épisode vidéo fait avec NotebookLM, rangé dans la zone. */
export interface Episode { id: string; agent: IdAgent; jour: Jour; titre: string; media: string | null; lien: string; vu: boolean }

/** Ce que Luther peut changer d'un agent. */
export type Reglage = Pick<Agent, 'nom' | 'sources' | 'consigne' | 'notebook'> & { rythme?: number };
