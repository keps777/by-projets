// Les 40 questions de « Connaître » (spec §36) : huit par thème, dans l'ordre des thèmes. Le numéro d'une question est sa place : ne pas réordonner.
import { THEMES, type Theme } from './modele.ts';

const PAR_THEME: Record<Theme, string[]> = {
  coeur: [
    'Qu’est-ce qui t’a donné de la joie ces derniers temps ?',
    'Qu’est-ce qui pèse le plus sur toi en ce moment ?',
    'Quand te sens-tu vraiment à ta place ?',
    'De quoi as-tu besoin quand une journée a été difficile ?',
    'Quel geste simple te fait sentir qu’on tient à toi ?',
    'Qu’est-ce que les gens comprennent souvent mal chez toi ?',
    'Quel souvenir d’enfance t’apaise encore ?',
    'Qu’est-ce que tu aimerais qu’on te demande plus souvent ?'
  ],
  foi: [
    'Qu’est-ce que Dieu t’apprend en ce moment ?',
    'Quel passage de la Bible t’accompagne ces jours-ci ?',
    'Comment as-tu rencontré Jésus, avec tes mots à toi ?',
    'Qu’est-ce qui t’aide à prier, et qu’est-ce qui t’en éloigne ?',
    'Quelle question sur la foi portes-tu sans en parler souvent ?',
    'Qu’est-ce qu’une église fidèle, pour toi ?',
    'De quelle manière aimes-tu servir les autres ?',
    'Comment aimerais-tu que la foi se vive à deux ?'
  ],
  famille: [
    'Qu’as-tu reçu de ta famille que tu veux garder ?',
    'Qu’est-ce que tu aimerais faire autrement que dans ta famille ?',
    'Chez toi, comment se passaient les désaccords ?',
    'Quelle place veux-tu que ta famille garde dans ta vie ?',
    'Qui t’a le plus appris à aimer, et comment ?',
    'Quelle tradition aimerais-tu transmettre un jour ?',
    'Comment imagines-tu un foyer où il fait bon vivre ?',
    'Qu’aimerais-tu que je sache avant de rencontrer les tiens ?'
  ],
  argent: [
    'Que représentait l’argent quand tu grandissais ?',
    'Qu’est-ce qui te donne un sentiment de sécurité ?',
    'Pour quoi aimes-tu dépenser sans hésiter ?',
    'Comment te décides-tu avant une grosse dépense ?',
    'Quelle place veux-tu donner à la générosité ?',
    'Qu’est-ce qui t’inquiète quand on parle d’argent ?',
    'Quand la famille demande de l’aide, qu’est-ce qui te paraît juste ?',
    'Qu’est-ce que « vivre bien » veut dire pour toi ?'
  ],
  avenir: [
    'Où te vois-tu dans cinq ans, si Dieu le permet ?',
    'Quel rêve n’as-tu pas encore osé commencer ?',
    'Qu’est-ce que tu ne voudrais sacrifier pour aucune carrière ?',
    'Dans quelle ville ou quel pays aimerais-tu vivre, et pourquoi ?',
    'Qu’aimerais-tu apprendre dans les années qui viennent ?',
    'Qui voudrais-tu avoir près de toi dans une année difficile, et pour quoi faire ?',
    'Qu’aimerais-tu qu’on dise de ta vie, plus tard ?',
    'Que demandes-tu à Dieu pour la suite ?'
  ]
};

export interface Question { n: number; theme: Theme; texte: string }
export const QUESTIONS: Question[] = THEMES.flatMap((t) => PAR_THEME[t.id].map((texte) => ({ theme: t.id, texte }))).map((q, i) => ({ ...q, n: i + 1 }));
