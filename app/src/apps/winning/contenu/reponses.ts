// Les réponses de terrain (spec §29) : pour chaque objection, le même chemin court. Versets Louis Segond 1910.
export interface Verset { ref: string; texte: string }
export interface Reponse {
  id: string;
  /** Ce qu’on te dit. */
  titre: string;
  /** Texte de la bulle, ligne par ligne ; absent : la réponse n’est que dans la liste. */
  bulle?: string[];
  mots: string;
  ecouter: string;
  demander: string;
  image: { nom: string; dire: string };
  verset: Verset;
  bonne: Verset & { dire: string };
}

const R = (ref: string, texte: string): Verset => ({ ref, texte });
const JEAN_3_16 = R('Jean 3:16', 'Car Dieu a tant aimé le monde qu’il a donné son Fils unique, afin que quiconque croit en lui ne périsse point, mais qu’il ait la vie éternelle.');

export const REPONSES: Reponse[] = [
  { id: 'quelqu-un-de-bien', titre: 'Je suis quelqu’un de bien', bulle: ['Je suis', 'quelqu’un', 'de bien'], mots: 'bon gentil gens bien tué personne morale oeuvres juge',
    ecouter: 'C’est bien que tu veuilles faire le bien. Qu’est-ce qu’être quelqu’un de bien, pour toi ?',
    demander: 'As-tu déjà menti, même un peu ?',
    image: { nom: 'Le juge et le coupable', dire: 'Devant un juge, les bonnes actions n’effacent pas la faute. Un bon juge ne ferme pas les yeux.' },
    verset: R('Romains 3:23', 'Car tous ont péché et sont privés de la gloire de Dieu;'),
    bonne: { ...R('Romains 6:23', 'Car le salaire du péché, c’est la mort; mais le don gratuit de Dieu, c’est la vie éternelle en Jésus-Christ notre Seigneur.'), dire: 'On ne gagne pas ce cadeau, on le reçoit. Jésus a payé à notre place.' } },
  { id: 'dieu-n-existe-pas', titre: 'Dieu n’existe pas', bulle: ['Dieu', 'n’existe pas'], mots: 'athée athéisme preuve croire existence',
    ecouter: 'Merci de le dire franchement. J’aimerais comprendre.',
    demander: 'Qu’est-ce qui t’amène à penser ça ?',
    image: { nom: 'Le livre et son auteur', dire: 'Un livre suppose un auteur. Un monde aussi ordonné, et toi qui cherches du sens : d’où cela vient-il ?' },
    verset: R('Romains 1:20', 'En effet, les perfections invisibles de Dieu, sa puissance éternelle et sa divinité, se voient comme à l’œil, depuis la création du monde, quand on les considère dans ses ouvrages. Ils sont donc inexcusables,'),
    bonne: { ...JEAN_3_16, dire: 'Ce Dieu n’est pas resté loin : il est venu en Jésus, qu’on peut connaître.' } },
  { id: 'pourquoi-le-mal', titre: 'Pourquoi le mal ?', bulle: ['Pourquoi', 'le mal ?'], mots: 'souffrance maladie guerre deuil mort injustice douleur',
    ecouter: 'La douleur d’abord : écoute sans expliquer. Dis simplement que tu es là.',
    demander: 'Est-ce que tu penses à quelque chose que tu as vécu ?',
    image: { nom: 'Le secouriste dans les décombres', dire: 'Dieu n’a pas regardé la souffrance de loin : il y est entré, jusqu’à la croix.' },
    verset: R('Jean 16:33', 'Je vous ai dit ces choses, afin que vous ayez la paix en moi. Vous aurez des tribulations dans le monde; mais prenez courage, j’ai vaincu le monde.'),
    bonne: { ...R('Apocalypse 21:4', 'Il essuiera toute larme de leurs yeux, et la mort ne sera plus; et il n’y aura plus ni deuil, ni cri, ni douleur, car les premières choses ont disparu.'), dire: 'Le mal n’aura pas le dernier mot. Jésus ressuscité le garantit.' } },
  { id: 'toutes-les-religions', titre: 'Toutes les religions se valent', bulle: ['Toutes les', 'religions', 'se valent'], mots: 'religion chemins islam bouddhisme tolérance',
    ecouter: 'Il y a du respect dans ce que tu dis. Que cherchent-elles toutes, selon toi ?',
    demander: 'Si elles disent le contraire sur Jésus, peuvent-elles toutes avoir raison ?',
    image: { nom: 'L’échelle et la main tendue', dire: 'La religion dit : monte jusqu’à Dieu. L’Évangile dit : Dieu est descendu jusqu’à toi.' },
    verset: R('Jean 14:6', 'Jésus lui dit: Je suis le chemin, la vérité, et la vie. Nul ne vient au Père que par moi.'),
    bonne: { ...R('Éphésiens 2:8-9', 'Car c’est par la grâce que vous êtes sauvés, par le moyen de la foi. Et cela ne vient pas de vous, c’est le don de Dieu. Ce n’est point par les œuvres, afin que personne ne se glorifie.'), dire: 'Ce n’est pas une échelle à gravir, c’est une grâce à recevoir.' } },
  { id: 'plus-tard', titre: 'Plus tard', bulle: ['Plus', 'tard'], mots: 'temps jeune occupé profiter demain',
    ecouter: 'Je comprends, la vie est pleine. Qu’est-ce qui prend toute la place en ce moment ?',
    demander: 'Qu’est-ce qui te retient aujourd’hui ?',
    image: { nom: 'Le gilet de sauvetage', dire: 'On ne met pas son gilet après le naufrage.' },
    verset: R('Jacques 4:14', 'Vous qui ne savez pas ce qui arrivera demain! car, qu’est-ce que votre vie? Vous êtes une vapeur qui paraît pour un peu de temps, et qui ensuite disparaît.'),
    bonne: { ...R('2 Corinthiens 6:2', 'Voici maintenant le temps favorable, voici maintenant le jour du salut.'), dire: 'La porte est ouverte aujourd’hui. Tu peux venir tel que tu es.' } },
  { id: 'bible-changee', titre: 'La Bible a été changée ?', bulle: ['La Bible', 'changée ?'], mots: 'texte traduction manuscrits fiable hommes écrite',
    ecouter: 'Bonne question : si elle a été changée, mieux vaut le savoir.',
    demander: 'Qu’est-ce qui aurait été changé, selon toi ? L’as-tu déjà lue ?',
    image: { nom: 'Les copies qu’on compare', dire: 'Des milliers de manuscrits anciens, copiés en des lieux différents : on les compare, et le message reste le même.' },
    verset: R('Matthieu 24:35', 'Le ciel et la terre passeront, mais mes paroles ne passeront point.'),
    bonne: { ...R('Jean 20:31', 'Mais ces choses ont été écrites afin que vous croyiez que Jésus est le Christ, le Fils de Dieu, et qu’en croyant vous ayez la vie en son nom.'), dire: 'Le mieux est de lire et de juger : commençons par l’Évangile de Jean.' } },
  { id: 'apres-la-mort', titre: 'Il y a quoi après la mort ?', mots: 'mort après paradis enfer rien ouvrir conversation néant',
    ecouter: 'Laisse la personne répondre à son rythme, sans corriger tout de suite.',
    demander: 'Il y a quoi après la mort, pour toi ?',
    image: { nom: 'Le voyage sans retour', dire: 'Pour un grand voyage, on veut savoir où l’on arrive avant de partir.' },
    verset: R('Hébreux 9:27', 'Et comme il est réservé aux hommes de mourir une seule fois, après quoi vient le jugement,'),
    bonne: { ...R('Jean 11:25', 'Jésus lui dit: Je suis la résurrection et la vie. Celui qui croit en moi vivra, quand même il serait mort;'), dire: 'Quelqu’un est revenu de la mort. Il offre la vie à qui croit en lui.' } },
  { id: 'eglise-hypocrites', titre: 'L’Église, c’est des hypocrites', mots: 'chrétiens pasteur scandale blessé église argent',
    ecouter: 'Si des chrétiens t’ont fait du mal, je le regrette. Ce n’est pas rien.',
    demander: 'Quelqu’un t’a-t-il blessé ?',
    image: { nom: 'L’hôpital', dire: 'Un hôpital est plein de malades : c’est pour eux qu’il existe. Regarde le médecin, pas seulement les patients.' },
    verset: R('Marc 2:17', 'Ce ne sont pas ceux qui se portent bien qui ont besoin de médecin, mais les malades. Je ne suis pas venu appeler des justes, mais des pécheurs.'),
    bonne: { ...R('Matthieu 11:28', 'Venez à moi, vous tous qui êtes fatigués et chargés, et je vous donnerai du repos.'), dire: 'Jésus ne t’invite pas d’abord à une institution, mais à lui.' } },
  { id: 'pas-de-pardon', titre: 'Dieu ne peut pas me pardonner', mots: 'faute honte coupable passé trop tard péché',
    ecouter: 'Tu n’as pas besoin de me raconter. Je t’écoute si tu le veux.',
    demander: 'Crois-tu qu’il existe une faute plus grande que la croix ?',
    image: { nom: 'La dette payée', dire: 'Quelqu’un a payé toute la dette à ta place. Il reste à l’accepter.' },
    verset: R('1 Jean 1:9', 'Si nous confessons nos péchés, il est fidèle et juste pour nous les pardonner, et pour nous purifier de toute iniquité.'),
    bonne: { ...R('1 Timothée 1:15', 'C’est une parole certaine et entièrement digne d’être reçue, que Jésus-Christ est venu dans le monde pour sauver les pécheurs, dont je suis le premier.'), dire: 'Celui qui écrit cela avait persécuté l’Église. Il a été pardonné.' } },
  { id: 'la-science', titre: 'La science a tout expliqué', mots: 'évolution big bang raison preuve scientifique',
    ecouter: 'La science est précieuse. Qu’est-ce qui te passionne en elle ?',
    demander: 'Elle dit comment ; dit-elle pourquoi tu es là ?',
    image: { nom: 'La bouilloire', dire: 'L’eau bout parce qu’on la chauffe, et aussi parce que quelqu’un veut du thé. Les deux réponses sont vraies.' },
    verset: R('Psaume 19:2', 'Les cieux racontent la gloire de Dieu, Et l’étendue manifeste l’œuvre de ses mains.'),
    bonne: { ...JEAN_3_16, dire: 'Le « pourquoi » a un nom : Dieu t’a aimé et a donné son Fils.' } },
  { id: 'chacun-sa-verite', titre: 'Chacun sa vérité', mots: 'relatif opinion vrai pour moi liberté',
    ecouter: 'Tu tiens à la liberté de chacun. Moi aussi.',
    demander: 'Si je crois que le poison est de l’eau, est-ce vrai pour moi ?',
    image: { nom: 'La carte et le terrain', dire: 'On peut choisir sa carte, pas la forme du terrain. La bonne carte est celle qui dit vrai.' },
    verset: R('Jean 14:6', 'Jésus lui dit: Je suis le chemin, la vérité, et la vie. Nul ne vient au Père que par moi.'),
    bonne: { ...R('Jean 8:32', 'vous connaîtrez la vérité, et la vérité vous affranchira.'), dire: 'La vérité n’est pas une arme : en Jésus, elle libère.' } },
  { id: 'pas-interesse', titre: 'Ça ne m’intéresse pas', mots: 'non merci indifférent privé refus',
    ecouter: 'Pas de souci, je ne force rien. Merci d’avoir répondu.',
    demander: 'Une seule question avant de partir : qu’est-ce qui compte le plus pour toi ?',
    image: { nom: 'La lettre non ouverte', dire: 'On ne sait pas ce qu’une lettre contient tant qu’on ne l’a pas ouverte.' },
    verset: R('Marc 8:36', 'Et que sert-il à un homme de gagner tout le monde, s’il perd son âme?'),
    bonne: { ...JEAN_3_16, dire: 'Laisse quelque chose à lire, remercie, et prie pour la personne.' } }
];

export const reponseParId = (id: string) => REPONSES.find((r) => r.id === id);
export const OUVERTURE = 'apres-la-mort';

/** Les cinq temps du chemin, avec la ligne à dire à chaque temps. */
export function etapesDe(r: Reponse): { nom: string; detail: string; dire: string; verset?: Verset; puis: string }[] {
  return [
    { nom: 'Écouter', detail: 'Laisse finir, sans couper', dire: r.ecouter, puis: 'Puis écoute.' },
    { nom: 'Demander', detail: 'Une vraie question', dire: `« ${r.demander} »`, puis: 'Puis écoute.' },
    { nom: 'L’image', detail: r.image.nom, dire: r.image.dire, puis: 'Demande : « Qu’en penses-tu ? »' },
    { nom: 'Le verset', detail: r.verset.ref, dire: `« ${r.verset.texte} »`, verset: r.verset, puis: 'Lisez-le ensemble.' },
    { nom: 'La bonne nouvelle', detail: r.bonne.ref, dire: `« ${r.bonne.texte} »`, verset: r.bonne, puis: r.bonne.dire }
  ];
}

const simple = (t: string) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[’']/g, ' ').replace(/œ/g, 'oe').toLowerCase();

/** Recherche : chaque mot saisi doit se trouver dans le titre, les mots-clés, les versets ou l’image. */
export function chercher(saisie: string): Reponse[] {
  const mots = simple(saisie).split(/\s+/).filter(Boolean);
  if (!mots.length) return REPONSES;
  return REPONSES.filter((r) => {
    const foin = simple([r.titre, r.mots, r.demander, r.image.nom, r.verset.ref, r.verset.texte, r.bonne.ref, r.bonne.texte].join(' '));
    return mots.every((m) => foin.includes(m));
  });
}
