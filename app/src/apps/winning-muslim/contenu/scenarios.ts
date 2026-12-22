// Entraînement : des profils fictifs, une phrase, trois réponses. Une seule écoute d'abord. Contenu à relire (spec §30).
import type { QuestionId } from '../modele.ts';

export interface Option { texte: string; retour: string; bonne?: boolean }

export interface Scenario {
  id: string;
  question: QuestionId;
  qui: string;
  dit: string;
  contexte: string;
  options: Option[];
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'fils-1', question: 'fils', qui: 'Une collègue', dit: 'Dieu n’a pas de fils. C’est une grave erreur de le dire.', contexte: 'Elle défend l’unicité de Dieu (sourate 112).',
    options: [
      { texte: 'Tu n’as simplement pas lu la Bible.', retour: 'Cela l’humilie et ferme la porte.' },
      { texte: 'Qu’est-ce que « fils » veut dire pour toi, dans cette phrase ?', retour: 'Tu découvres ce qu’elle refuse, et souvent tu le refuses aussi.', bonne: true },
      { texte: 'Ce n’est qu’un titre, ne t’inquiète pas.', retour: 'Tu caches ce que tu crois : ce n’est ni vrai ni respectueux.' }
    ]
  },
  {
    id: 'fils-2', question: 'fils', qui: 'Un voisin', dit: 'Donc pour vous, Dieu s’est marié avec Marie ?', contexte: 'Il a compris « fils » au sens d’un enfant né d’un couple.',
    options: [
      { texte: 'Non, jamais. Nous le rejetons aussi. Puis-je te dire ce que ce mot signifie pour nous ?', retour: 'Tu lèves le malentendu et tu demandes la permission de continuer.', bonne: true },
      { texte: 'C’est plus compliqué que ça, laisse tomber.', retour: 'Le malentendu reste entier.' },
      { texte: 'C’est votre livre qui invente cela.', retour: 'Attaquer son livre ne répond pas à sa question.' }
    ]
  },
  {
    id: 'bible-1', question: 'bible', qui: 'Un étudiant', dit: 'Votre Bible a été changée.', contexte: 'Il l’a appris depuis l’enfance.',
    options: [
      { texte: 'Impossible, il n’y a aucune différence entre les copies.', retour: 'Ce n’est pas vrai : les copies ont des variantes.' },
      { texte: 'Et ton livre, alors ?', retour: 'La réplique transforme la conversation en combat.' },
      { texte: 'Bonne question. Quand penses-tu qu’elle a été changée ?', retour: 'Tu prends sa question au sérieux et vous pouvez regarder les faits ensemble.', bonne: true }
    ]
  },
  {
    id: 'bible-2', question: 'bible', qui: 'Une voisine', dit: 'Il y a plein de versions. Laquelle est la vraie ?', contexte: 'Elle confond traductions et textes différents.',
    options: [
      { texte: 'La mienne. Les autres ne valent rien.', retour: 'C’est faux et cela sonne arrogant.' },
      { texte: 'Ce sont surtout des traductions, faites à partir des textes en hébreu et en grec. Veux-tu que nous comparions un passage ?', retour: 'Réponse claire, et vous ouvrez le texte ensemble.', bonne: true },
      { texte: 'Peu importe, l’essentiel est de croire.', retour: 'Sa question est honnête : elle mérite une réponse.' }
    ]
  },
  {
    id: 'trinite-1', question: 'trinite', qui: 'Un collègue', dit: 'Vous adorez trois dieux.', contexte: 'Pour lui, c’est la faute la plus sérieuse.',
    options: [
      { texte: 'Nous croyons en un seul Dieu, moi aussi. Qu’est-ce que tu entends par « trois » ?', retour: 'Tu dis ce que vous avez en commun, puis tu écoutes.', bonne: true },
      { texte: 'Trois ou un, c’est pareil.', retour: 'Cela confirme sa crainte.' },
      { texte: 'Tu ne peux pas comprendre sans la foi.', retour: 'Il se sent rejeté avant même d’avoir parlé.' }
    ]
  },
  {
    id: 'trinite-2', question: 'trinite', qui: 'Une camarade', dit: 'La Trinité, c’est Dieu, Marie et Jésus, non ?', contexte: 'C’est ce qu’elle a compris.',
    options: [
      { texte: 'Qui t’a raconté des bêtises pareilles ?', retour: 'La moquerie blesse et n’explique rien.' },
      { texte: 'Oui, à peu près.', retour: 'C’est faux : Marie n’est pas adorée comme Dieu dans la Trinité.' },
      { texte: 'Non : Marie n’en fait pas partie. Nous parlons d’un seul Dieu, Père, Fils et Saint-Esprit.', retour: 'Tu corriges avec douceur, sans t’embrouiller.', bonne: true }
    ]
  },
  {
    id: 'croix-1', question: 'croix', qui: 'Une infirmière', dit: 'Jésus n’est pas mort sur la croix.', contexte: 'Elle tient à l’honneur de Jésus (sourate 4:157).',
    options: [
      { texte: 'C’est faux, ton livre se trompe.', retour: 'Cela ferme la porte.' },
      { texte: 'Qu’est-ce qui te rend cela important ?', retour: 'Tu écoutes avant de répondre.', bonne: true },
      { texte: 'Laisse-moi tout t’expliquer.', retour: 'Un long discours sans écoute lasse vite.' }
    ]
  },
  {
    id: 'croix-2', question: 'croix', qui: 'Un ami du sport', dit: 'Dieu ne laisserait jamais son prophète mourir comme ça.', contexte: 'La honte de la croix le choque.',
    options: [
      { texte: 'Tu as raison de trouver cela choquant. Et si Dieu ne l’avait pas abandonné, mais relevé ?', retour: 'Tu reconnais sa difficulté et tu montres la résurrection.', bonne: true },
      { texte: 'Les prophètes souffrent, c’est tout.', retour: 'La réponse est courte et n’écoute pas ce qui le choque.' },
      { texte: 'Si tu refuses la croix, inutile d’en parler.', retour: 'Tu abandonnes la conversation.' }
    ]
  },
  {
    id: 'prophete-1', question: 'prophete', qui: 'Un voisin âgé', dit: 'Et toi, que penses-tu de notre Prophète ?', contexte: 'La question touche ce qu’il aime.',
    options: [
      { texte: 'Je préfère ne pas te dire ce que j’en pense de mal.', retour: 'L’insinuation est une attaque déguisée.' },
      { texte: 'Je te respecte. Moi, je suis Jésus : puis-je te raconter pourquoi ?', retour: 'Tu restes vrai, tu n’attaques personne, tu parles de Jésus.', bonne: true },
      { texte: 'C’est un prophète, comme tu le dis.', retour: 'Tu dis ce que tu ne crois pas pour éviter la gêne.' }
    ]
  },
  {
    id: 'prophete-2', question: 'prophete', qui: 'Une étudiante', dit: 'Le Prophète est venu après Jésus, il complète tout.', contexte: 'Pour elle, il est le dernier messager (sourate 33:40).',
    options: [
      { texte: 'Qu’est-ce qui te manque, selon toi, dans ce que Jésus a dit ?', retour: 'Ta question ramène à Jésus sans attaquer.', bonne: true },
      { texte: 'Les derniers arrivés ne sont pas les meilleurs.', retour: 'La pique ferme le dialogue.' },
      { texte: 'On ne sera jamais d’accord, changeons de sujet.', retour: 'Elle ouvrait une porte : tu la refermes.' }
    ]
  },
  {
    id: 'oeuvres-1', question: 'oeuvres', qui: 'Un collègue', dit: 'Moi, je prie et je jeûne. Dieu verra mes bonnes actions.', contexte: 'Il prend Dieu au sérieux.',
    options: [
      { texte: 'Tout cela ne sert à rien.', retour: 'Tu méprises ce qu’il offre à Dieu de tout son cœur.' },
      { texte: 'Je vois que tu prends Dieu au sérieux. Comment sais-tu que cela suffit ?', retour: 'Tu honores son sérieux et tu poses la vraie question.', bonne: true },
      { texte: 'Très bien, chacun sa méthode.', retour: 'La conversation s’arrête avant la bonne nouvelle.' }
    ]
  },
  {
    id: 'oeuvres-2', question: 'oeuvres', qui: 'Une amie', dit: 'Si tout est pardonné d’avance, vous pouvez faire n’importe quoi.', contexte: 'La grâce lui paraît injuste.',
    options: [
      { texte: 'La grâce change le cœur : on obéit par reconnaissance. Puis-je te raconter ce qu’elle a changé chez moi ?', retour: 'Tu réponds avec ta vie, pas seulement avec des idées.', bonne: true },
      { texte: 'Oui, c’est l’avantage.', retour: 'La plaisanterie confirme sa crainte.' },
      { texte: 'Vous, vous avez peur de Dieu, c’est tout.', retour: 'Juger sa foi ne répond pas à son objection.' }
    ]
  }
];
