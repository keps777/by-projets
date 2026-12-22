// La famille des temps de prière (spec §22) : l'action de grâce, puis louange, repentance et attente, plus courts, sur le même moteur.
import type { Parcours } from './types.ts';
import { GRACE } from './grace.ts';

export const LOUANGE: Parcours = {
  id: 'louange', nom: 'Louange', resume: 'Sa grandeur, son nom, avec le ciel', envoi: 'Psaumes 150:6',
  mouvements: [
    {
      id: 'grandeur', nom: 'Sa grandeur', titre: 'Tu es grand.',
      intro: 'La louange ne demande rien et ne compte pas les dons : elle regarde Dieu. Lis à voix haute.',
      ouverture: 'Psaumes 145:3', libre: 'Tu es…',
      invitations: [
        { id: 'royaume', titre: 'Tu domines sur tout', ref: '1 Chroniques 29:12', question: 'Qu’est-ce qui prétend régner sur toi ? Remets-le sous lui.', amorce: 'La puissance et la force sont en ta main' },
        { id: 'sagesse', titre: 'La sagesse est à toi', ref: 'Daniel 2:20', question: 'Loue-le pour ce que tu ne comprends pas et que lui comprend.', amorce: 'La sagesse et la puissance sont à toi' },
        { id: 'cieux', titre: 'Tes cieux parlent', ref: 'Psaumes 8:4', question: 'Regarde dehors, ou souviens-toi d’un ciel. Qui a fait cela ?', amorce: 'La lune et les étoiles sont l’ouvrage de tes doigts' },
        { id: 'merveilles', titre: 'Qui est comme toi ?', ref: 'Exode 15:11', question: 'Cherche à qui le comparer. Personne.', amorce: 'Qui est comme toi, magnifique en sainteté' }
      ]
    },
    {
      id: 'nom', nom: 'Son nom', titre: 'Que ton nom soit loué.',
      intro: 'Il s’est nommé lui-même. Redis-lui ses noms, un à un, sans te presser.',
      ouverture: 'Psaumes 113:3', libre: 'Toi, mon…',
      invitations: [
        { id: 'misericordieux', titre: 'Miséricordieux et faisant grâce', ref: 'Exode 34:6', question: 'C’est ainsi qu’il s’est présenté à Moïse. Réponds-lui.', amorce: 'Je te loue, toi qui fais grâce' },
        { id: 'berger', titre: 'Mon berger', ref: 'Psaumes 23:1', question: 'Où t’a-t-il conduit ?', amorce: 'Tu es mon berger' },
        { id: 'refuge', titre: 'Ma confiance et mon lieu fort', ref: 'Psaumes 91:2', question: 'De quoi te réfugies-tu en lui ?', amorce: 'Tu es ma confiance et mon lieu fort' },
        { id: 'soleil', titre: 'Un soleil et un bouclier', ref: 'Psaumes 84:12', question: 'As-tu besoin de lumière ou de protection ?', amorce: 'Tu es mon soleil et mon bouclier' }
      ]
    },
    {
      id: 'ciel', nom: 'Avec le ciel', titre: 'Avec ceux qui l’adorent.',
      intro: 'Tu ne loues pas seul : le ciel chante déjà. Joins ta voix, debout, à genoux ou en chantant.',
      ouverture: 'Psaumes 95:6', libre: 'Je te loue…',
      invitations: [
        { id: 'saint', titre: 'Saint, saint, saint', ref: 'Apocalypse 4:8', question: 'Répète-le lentement, jusqu’à ce que le reste se taise.', amorce: 'Saint, saint, saint es-tu, Seigneur Dieu Tout-puissant' },
        { id: 'agneau', titre: 'Digne est l’Agneau', ref: 'Apocalypse 5:12', question: 'Il a été immolé. Que lui dois-tu ?', amorce: 'Digne est l’Agneau qui a été immolé' },
        { id: 'vie', titre: 'Ta bonté vaut mieux que la vie', ref: 'Psaumes 63:4', question: 'Peux-tu le dire vraiment ? Dis-le, et demande à le croire.', amorce: 'Ta bonté est meilleure que la vie' },
        { id: 'toujours', titre: 'En tout temps', ref: 'Psaumes 34:2', question: 'Même aujourd’hui, tel qu’il est ?', amorce: 'Je te bénirai en tout temps' }
      ]
    }
  ]
};

export const REPENTANCE: Parcours = {
  id: 'repentance', nom: 'Repentance', resume: 'Se laisser sonder, confesser, recevoir le pardon', envoi: 'Psaumes 103:12',
  mouvements: [
    {
      id: 'sonde', nom: 'Sonde-moi', titre: 'Sonde-moi.',
      intro: 'Ne fouille pas seul : demande-lui de montrer. Puis attends un moment en silence.',
      ouverture: 'Psaumes 139:23-24', libre: 'Montre-moi…',
      invitations: [
        { id: 'grace', titre: 'Use de grâce', ref: 'Psaumes 51:3', question: 'Approche-toi par sa bonté, pas par tes excuses.', amorce: 'Use de grâce envers moi selon ta bonté' },
        { id: 'publicain', titre: 'Comme le publicain', ref: 'Luc 18:13', question: 'Sans te comparer à personne : où en es-tu ?', amorce: 'Sois apaisé envers moi, pécheur' }
      ]
    },
    {
      id: 'confesser', nom: 'Confesser', titre: 'Nomme-le.', special: 'prive',
      intro: 'Appelle le péché par son nom : pensées, paroles, actes, et le bien que tu n’as pas fait.',
      ouverture: 'Proverbes 28:13', libre: 'Je renonce à…',
      prive: { invite: 'J’ai péché en…', note: 'Privé : rien de ce champ n’est enregistré. Il s’efface quand tu quittes.' },
      invitations: [
        { id: 'cache', titre: 'Je ne cache plus', ref: 'Psaumes 32:5', question: 'Qu’est-ce que tu évites de regarder ?', amorce: 'Je ne te cache plus mon péché' },
        { id: 'abandonne', titre: 'Je l’abandonne', ref: 'Ésaïe 55:7', question: 'Que feras-tu concrètement pour le quitter ?', amorce: 'Je quitte ma voie et je retourne à toi' }
      ]
    },
    {
      id: 'recevoir', nom: 'Recevoir', titre: 'Reçois le pardon.',
      intro: 'La repentance ne finit pas sur la faute. Lis la promesse et crois-la.',
      ouverture: '1 Jean 1:9', libre: 'Merci de…',
      invitations: [
        { id: 'neige', titre: 'Blanc comme la neige', ref: 'Ésaïe 1:18', question: 'Laisse le verset répondre à ce que tu viens de confesser.', amorce: 'Tu rends mes péchés blancs comme la neige' },
        { id: 'loin', titre: 'Éloigné de moi', ref: 'Psaumes 103:12', question: 'Ce qu’il a éloigné, ne va pas le rechercher.', amorce: 'Tu as éloigné de moi mes transgressions' },
        { id: 'joie', titre: 'La joie du ciel', ref: 'Luc 15:7', question: 'Ton retour ne l’ennuie pas. Il le réjouit.', amorce: 'Tu te réjouis quand je reviens à toi' }
      ]
    },
    {
      id: 'repartir', nom: 'Repartir', titre: 'Un cœur neuf.',
      intro: 'Demande la force de marcher autrement, et vois s’il faut réparer quelque chose auprès de quelqu’un.',
      ouverture: 'Psaumes 51:12', libre: 'Je vais réparer…',
      invitations: [
        { id: 'chemin', titre: 'Montre-moi le chemin', ref: 'Psaumes 143:8', question: 'Quel est le premier pas, dès aujourd’hui ?', amorce: 'Fais-moi connaître le chemin où j’ai à marcher' },
        { id: 'lautre', titre: 'Faire la paix', ref: 'Jacques 5:16', question: 'À qui dois-tu demander pardon, ou qui peut prier avec toi ?', amorce: 'Donne-moi le courage de confesser et de réparer' }
      ]
    }
  ]
};

export const ATTENTE: Parcours = {
  id: 'attente', nom: 'Attente', resume: 'Se tenir tranquille, rappeler ses promesses, persévérer', envoi: 'Psaumes 27:14',
  mouvements: [
    {
      id: 'silence', nom: 'Le silence', titre: 'Tiens-toi tranquille.',
      intro: 'S’attendre à Dieu, c’est d’abord cesser de parler et de calculer. Reste deux minutes sans rien dire.',
      ouverture: 'Psaumes 46:11', libre: 'Seigneur, j’attends…',
      invitations: [
        { id: 'ame', titre: 'Mon âme, repose-toi', ref: 'Psaumes 62:6', question: 'Parle à ton âme comme le psalmiste parle à la sienne.', amorce: 'Mon attente est en toi' },
        { id: 'matin', titre: 'J’attends ta parole', ref: 'Psaumes 130:5', question: 'Qu’est-ce que tu guettes ?', amorce: 'Mon âme t’attend, et j’espère en ta parole' },
        { id: 'bon', titre: 'Il est bon d’attendre', ref: 'Lamentations 3:25-26', question: 'Qu’est-ce que la hâte t’a déjà coûté ?', amorce: 'Tu es bon pour l’âme qui te cherche' }
      ]
    },
    {
      id: 'promesses', nom: 'Ses promesses', titre: 'Rappelle ses promesses.',
      intro: 'L’attente tient par ce qu’il a dit, pas par ce que tu vois.',
      ouverture: 'Hébreux 11:1', libre: 'Tu as dit…',
      invitations: [
        { id: 'force', titre: 'Des forces neuves', ref: 'Ésaïe 40:31', question: 'Où es-tu à bout ?', amorce: 'Tu renouvelles la force de ceux qui s’attendent à toi' },
        { id: 'agira', titre: 'Il agira', ref: 'Psaumes 37:5', question: 'Quelle voie n’as-tu pas encore remise à lui ?', amorce: 'Je remets ma voie sur toi, et tu agiras' },
        { id: 'vision', titre: 'Elle viendra', ref: 'Habacuc 2:3', question: 'Écris ou redis ce que tu crois avoir reçu de lui.', amorce: 'Ce que tu as dit viendra' }
      ]
    },
    {
      id: 'perseverer', nom: 'Persévérer', titre: 'Ne te lasse pas.', special: 'sujets',
      intro: 'Reprends tes sujets un à un et demande encore.',
      ouverture: 'Romains 12:12', libre: 'Je te demande encore…',
      invitations: [
        { id: 'demandez', titre: 'Demande, cherche, frappe', ref: 'Matthieu 7:7', question: 'Lequel des trois te manque : demander, chercher ou frapper ?', amorce: 'Je demande, je cherche et je frappe' },
        { id: 'veiller', titre: 'Veiller avec des mercis', ref: 'Colossiens 4:2', question: 'Qu’as-tu déjà vu bouger dans cette attente ?', amorce: 'Garde-moi persévérant et reconnaissant' },
        { id: 'cri', titre: 'Crie vers moi', ref: 'Jérémie 33:3', question: 'Qu’as-tu seulement murmuré ? Dis-le plus fort.', amorce: 'Je crie vers toi, et tu me répondras' }
      ]
    }
  ]
};

export const PARCOURS: Parcours[] = [GRACE, LOUANGE, REPENTANCE, ATTENTE];
export const parcoursDe = (id: string): Parcours | undefined => PARCOURS.find((p) => p.id === id);
