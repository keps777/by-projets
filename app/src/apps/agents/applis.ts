// Ce que Nathan surveille (spec §44) : chaque application de la suite, le délai au-delà duquel il reprend,
// la raison de s'y remettre et un verset (Louis Segond 1910, à relire). Les portails (liens) ne sont pas suivis.
export interface Suivie {
  id: string;
  /** Le préfixe de ses fiches (apps/commun/donnees.ts). */
  prefixe: string;
  /** Le point du rapport où elle met du temps, s'il y en a un. */
  code: string;
  /** Jours sans rien avant le premier rappel. */
  seuil: number;
  /** Pourquoi m'y remettre. */
  motif: string;
  verset: string;
  ref: string;
}

export const SUIVIES: Suivie[] = [
  { id: 'rdqd', prefixe: 'rdqd:', code: 'DDEWG', seuil: 1, motif: 'Ta journée commence avec Dieu, ou elle commence sans lui.', verset: 'Cherchez premièrement le royaume et la justice de Dieu ; et toutes ces choses vous seront données par-dessus.', ref: 'Matthieu 6:33' },
  { id: 'priere', prefixe: 'priere:', code: 'PA', seuil: 1, motif: 'Ce que tu ne portes pas dans la prière, tu le portes seul.', verset: 'Priez sans cesse.', ref: '1 Thessaloniciens 5:17' },
  { id: 'ma-bible', prefixe: 'mabible:', code: 'BR', seuil: 1, motif: 'Tu ne peux pas obéir à une Parole que tu ne lis pas.', verset: 'Que ce livre de la loi ne s’éloigne point de ta bouche ; médite-le jour et nuit.', ref: 'Josué 1:8' },
  { id: 'compte-rendu', prefixe: 'rendu:', code: '', seuil: 1, motif: 'Un jour non rendu est un jour qu’on ne peut plus corriger.', verset: 'Rachetez le temps, car les jours sont mauvais.', ref: 'Éphésiens 5:16' },
  { id: 'lire', prefixe: 'lire:', code: 'CL', seuil: 3, motif: 'Les livres que tu ne lis pas ne te formeront pas.', verset: 'Applique-toi à la lecture, à l’exhortation, à l’enseignement.', ref: '1 Timothée 4:13' },
  { id: 'ensemble', prefixe: 'ensemble:', code: 'PWO', seuil: 7, motif: 'Prier seul ne remplace pas prier avec tes frères.', verset: 'Là où deux ou trois sont assemblés en mon nom, je suis au milieu d’eux.', ref: 'Matthieu 18:20' },
  { id: 'finances', prefixe: 'finances:', code: '', seuil: 7, motif: 'L’argent qu’on ne suit pas part sans demander.', verset: 'Connais bien chacune de tes brebis, donne tes soins à tes troupeaux.', ref: 'Proverbes 27:23' },
  { id: 'donner-a-dieu', prefixe: 'offrir:', code: 'DON-DIEU', seuil: 30, motif: 'Ce que tu dois à Dieu passe avant le reste.', verset: 'Apportez à la maison du trésor toutes les dîmes.', ref: 'Malachie 3:10' },
  { id: 'donner', prefixe: 'donner:', code: '', seuil: 14, motif: 'Honorer ceux à qui tu dois ne se fait pas un jour par an.', verset: 'Rendez à tous ce qui leur est dû.', ref: 'Romains 13:7' },
  { id: 'jeuner', prefixe: 'jeuner:', code: '', seuil: 14, motif: 'Le jeûne n’est pas une option pour celui qui cherche Dieu.', verset: 'Lorsque vous jeûnez, ne prenez pas un air triste.', ref: 'Matthieu 6:16' },
  { id: 'retraites', prefixe: 'retraites:', code: '', seuil: 30, motif: 'Sans temps à l’écart, tu cours à vide.', verset: 'Venez à l’écart dans un lieu désert, et reposez-vous un peu.', ref: 'Marc 6:31' },
  { id: 'winning', prefixe: 'winning:', code: '', seuil: 7, motif: 'Des gens autour de toi n’ont jamais entendu l’Évangile de ta bouche.', verset: 'Le fruit du juste est un arbre de vie, et le sage s’empare des âmes.', ref: 'Proverbes 11:30' },
  { id: 'winning-muslim', prefixe: 'muslim:', code: '', seuil: 7, motif: 'Tes amis musulmans attendent que tu leur parles de Jésus.', verset: 'Allez, faites de toutes les nations des disciples.', ref: 'Matthieu 28:19' },
  { id: 'winning-famille', prefixe: 'famille:', code: '', seuil: 7, motif: 'Ta famille d’abord : personne ne la portera à ta place.', verset: 'Crois au Seigneur Jésus, et tu seras sauvé, toi et ta famille.', ref: 'Actes 16:31' },
  { id: 'winning-luther-ia', prefixe: 'winningia:', code: '', seuil: 7, motif: 'Luther AI est un moyen : les étudiants sont le but.', verset: 'Allez, faites de toutes les nations des disciples.', ref: 'Matthieu 28:19' },
  { id: 'servir', prefixe: 'servir:', code: '', seuil: 7, motif: 'EN VRAI n’avance pas tout seul.', verset: 'Soyez fermes, inébranlables, travaillant de mieux en mieux à l’œuvre du Seigneur.', ref: '1 Corinthiens 15:58' },
  { id: 'disciple', prefixe: 'disciple:', code: '', seuil: 7, motif: 'Un disciple qu’on ne suit pas s’en va.', verset: 'Ce que tu as entendu de moi… confie-le à des hommes fidèles.', ref: '2 Timothée 2:2' },
  { id: 'actions', prefixe: 'actions:', code: '', seuil: 14, motif: 'Une action évangélique non préparée n’aura pas lieu.', verset: 'Celui donc qui sait faire ce qui est bien, et qui ne le fait pas, commet un péché.', ref: 'Jacques 4:17' },
  { id: 'assemblee', prefixe: 'assemblee:', code: '', seuil: 14, motif: 'Une maison ouverte demande qu’on la prépare.', verset: 'Ils rompaient le pain dans les maisons.', ref: 'Actes 2:46' },
  { id: 'perseverer', prefixe: 'perseverer:', code: '', seuil: 7, motif: 'La communion fraternelle se perd quand on ne la soigne pas.', verset: 'N’abandonnons pas notre assemblée, comme c’est la coutume de quelques-uns.', ref: 'Hébreux 10:25' },
  { id: 'batir', prefixe: 'batir:', code: '', seuil: 7, motif: 'Les relations que Dieu t’a confiées se bâtissent pierre par pierre.', verset: 'Deux valent mieux qu’un.', ref: 'Ecclésiaste 4:9' },
  { id: 'papiers', prefixe: 'papiers:', code: '', seuil: 30, motif: 'Un papier oublié coûte cher le jour où on en a besoin.', verset: 'Celui qui est fidèle dans les moindres choses l’est aussi dans les grandes.', ref: 'Luc 16:10' }
];
