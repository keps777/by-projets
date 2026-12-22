// Six questions fréquentes : ce que croit mon ami (dit loyalement), ce que nous précisons, un verset, une question à lui poser.
// Aucune moquerie, aucune attaque contre les personnes. Contenu à relire (spec §30).
import type { QuestionId } from '../modele.ts';
import type { VersetId } from './versets.ts';

export type Icone = 'personne' | 'livre' | 'anneaux' | 'croix' | 'rouleau' | 'balance';

export interface Question {
  id: QuestionId;
  titre: string;
  /** Deux lignes dans la roue. */
  roue: [string, string];
  /** Nom court (cahier, parcours). */
  court: string;
  icone: Icone;
  /** Mots pour la recherche. */
  mots: string;
  ecoute: { texte: string; source: string };
  precise: string;
  montre: VersetId;
  aussi?: VersetId;
  demande: { texte: string; note?: string };
  garde: { titre: string; texte: string };
  aSavoir: string[];
}

export const QUESTIONS: Question[] = [
  {
    id: 'fils', titre: 'Jésus, Fils de Dieu ?', roue: ['Fils', 'de Dieu ?'], court: 'Fils de Dieu', icone: 'personne',
    mots: 'fils enfant engendré père marie dieu incarnation jésus issa',
    ecoute: { texte: 'Pour lui, Dieu est un : il n’engendre pas et n’a pas été engendré.', source: 'Coran, sourate 112' },
    precise: 'Dieu n’a pas eu d’enfant avec Marie : nous le rejetons aussi. « Fils » dit qui est Jésus, la Parole de Dieu venue parmi nous.',
    montre: 'parole',
    demande: { texte: 'Le Coran appelle Jésus une parole venant de Dieu : qu’est-ce que cela veut dire pour toi ?', note: 'Sourate 4:171, qui refuse aussi qu’il soit fils : ne lui fais pas dire le contraire.' },
    garde: { titre: 'Ne ridiculise pas sa foi', texte: 'Une question vaut mieux qu’un débat.' },
    aSavoir: ['Le Coran honore Jésus : il l’appelle le Messie (3:45) et raconte sa naissance d’une vierge (sourate 19).']
  },
  {
    id: 'bible', titre: 'La Bible, falsifiée ?', roue: ['Bible', 'falsifiée ?'], court: 'La Bible', icone: 'livre',
    mots: 'bible falsifiée changée altérée corrompue évangile torah manuscrit texte injil',
    ecoute: { texte: 'Beaucoup de musulmans ont appris que la Torah et l’Évangile ont été altérés, dans le texte ou dans le sens.', source: 'On cite souvent les sourates 2:79 et 5:13' },
    precise: 'Le Coran parle aussi de l’Évangile comme donné par Dieu (5:46-47). Et sois franc : les copies ont des variantes. Les Bibles sérieuses les signalent.',
    montre: 'herbe',
    demande: { texte: 'Quand, et par qui, aurait-elle été changée ?' },
    garde: { titre: 'Sois franc', texte: 'Reconnais les variantes. N’avance aucun chiffre dont tu n’es pas sûr.' },
    aSavoir: [
      'Le grand rouleau d’Ésaïe, trouvé à Qumrân, a été copié avant Jésus-Christ.',
      'Le papyrus P52 est un petit fragment de l’Évangile de Jean, parmi les plus anciens connus. Sa date exacte est débattue.',
      'Le Codex Sinaïticus, du IVe siècle, contient le Nouveau Testament entier.',
      'La fin de Marc (16:9-20) et le récit de Jean 7:53 à 8:11 manquent dans de très anciens manuscrits.'
    ]
  },
  {
    id: 'trinite', titre: 'Trois dieux ?', roue: ['Trois', 'dieux ?'], court: 'Trinité', icone: 'anneaux',
    mots: 'trinité trois dieux un seul associer saint-esprit marie père',
    ecoute: { texte: 'Pour lui, associer quelqu’un à Dieu est une faute très grave. Le Coran dit : ne dites pas « Trois ».', source: 'Sourates 4:48 et 4:171' },
    precise: 'Nous croyons en un seul Dieu. La Trinité n’est pas trois dieux, et Marie n’en fait pas partie : un seul Dieu, Père, Fils et Saint-Esprit.',
    montre: 'unique', aussi: 'nom',
    demande: { texte: 'Quand des chrétiens disent « Trinité », qu’est-ce que tu comprends ?' },
    garde: { titre: 'N’explique pas tout', texte: 'Aucune image ne suffit : n’en force pas une.' },
    aSavoir: ['Le Coran interroge Jésus sur ceux qui le prendraient, lui et sa mère, pour deux divinités (5:116). Tu peux dire : nous refusons cela aussi.']
  },
  {
    id: 'croix', titre: 'Mort sur la croix ?', roue: ['Mort sur', 'la croix ?'], court: 'La croix', icone: 'croix',
    mots: 'croix crucifié mort résurrection ressuscité sacrifice pilate',
    ecoute: { texte: 'Il croit que Jésus n’a été ni tué ni crucifié, que cela n’a été qu’une apparence, et que Dieu l’a élevé vers lui. Il tient à l’honneur de Jésus.', source: 'Coran, sourate 4:157-158' },
    precise: 'Nous aussi, nous croyons que Dieu ne l’a pas abandonné à la mort : il l’a ressuscité. Et Jésus a dit qu’il donnait sa vie lui-même.',
    montre: 'donne',
    demande: { texte: 'Si Dieu voulait montrer son amour jusqu’au bout, à quoi cela ressemblerait-il ?' },
    garde: { titre: 'Honore Jésus avec lui', texte: 'Il veut le protéger de la honte : commence par là.' },
    aSavoir: ['Tacite, historien romain non chrétien, écrit au début du IIe siècle que « Christus » fut exécuté sous Ponce Pilate (Annales).']
  },
  {
    id: 'prophete', titre: 'Et le Prophète ?', roue: ['Et le', 'Prophète ?'], court: 'Prophète', icone: 'rouleau',
    mots: 'prophète muhammad mahomet messager sceau dernier coran',
    ecoute: { texte: 'Pour lui, Muhammad est le messager de Dieu et le sceau des prophètes. Il l’aime : toute moquerie le blesse.', source: 'Coran, sourate 33:40' },
    precise: 'Réponds pour toi, sans attaquer personne : « Je te respecte. Je crois que Dieu a parlé d’une manière unique en Jésus, et je ne veux pas te dire ce que je ne crois pas. »',
    montre: 'parFils',
    demande: { texte: 'Qu’est-ce que tu sais de Jésus ? Veux-tu lire un récit de sa vie avec moi ?' },
    garde: { titre: 'Aucune attaque', texte: 'Ni contre lui, ni contre son Prophète.' },
    aSavoir: ['Certains lisent dans le Coran que Jésus a annoncé un messager nommé Ahmad (61:6). Écoute, puis reviens à ce que Jésus dit dans les Évangiles.']
  },
  {
    id: 'oeuvres', titre: 'Mes bonnes actions ?', roue: ['Mes bonnes', 'actions ?'], court: 'Œuvres', icone: 'balance',
    mots: 'œuvres oeuvres actions bonnes balance jugement paradis salut grâce pardon',
    ecoute: { texte: 'Il croit que les actes seront pesés au dernier jour, et il espère aussi en la miséricorde de Dieu. Ne le résume pas à « se sauver tout seul ».', source: 'Coran, sourates 7:8-9 et 101:6-9' },
    precise: 'Pour nous aussi, les actes comptent. Mais ils ne nous sauvent pas : le salut est un don, et les bonnes œuvres en sont le fruit.',
    montre: 'grace',
    demande: { texte: 'Qu’est-ce qui peut te donner l’assurance que Dieu t’accueille ?' },
    garde: { titre: 'Aucune supériorité', texte: 'Tu n’es pas meilleur que lui : tu as reçu un don.' },
    aSavoir: ['Un hadith bien connu (Al-Boukhari, Mouslim) dit que les actes seuls ne font entrer personne au paradis sans la miséricorde de Dieu.']
  }
];

export const questionDe = (id: string | undefined): Question | undefined => QUESTIONS.find((q) => q.id === id);
