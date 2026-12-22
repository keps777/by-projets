// L'action de grâce, en six mouvements (spec §22).
import type { Parcours } from './types.ts';

export const GRACE: Parcours = {
  id: 'grace',
  nom: 'Action de grâce',
  resume: 'Six mouvements : de ce qu’il est à ce que tu attends',
  envoi: 'Psaumes 136:1',
  mouvements: [
    {
      id: 'qui', nom: 'Qui Il est', titre: 'Merci pour qui tu es.',
      intro: 'Avant ce qu’il donne, ce qu’il est. Choisis un trait, lis le verset lentement, puis dis-le-lui.',
      ouverture: 'Psaumes 100:5', libre: 'Tu es…',
      invitations: [
        { id: 'bon', titre: 'Tu es bon', ref: 'Psaumes 145:9', question: 'Où sa bonté t’a-t-elle rejoint ces derniers jours ?', amorce: 'Tu es bon' },
        { id: 'fidele', titre: 'Tu es fidèle', ref: 'Lamentations 3:22-23', question: 'Qu’a-t-il tenu pour toi, alors que toi tu n’as pas toujours tenu ?', amorce: 'Ta fidélité s’est renouvelée ce matin' },
        { id: 'misericorde', titre: 'Tu es miséricordieux', ref: 'Psaumes 103:8', question: 'Quand a-t-il été lent à la colère avec toi ?', amorce: 'Tu es lent à la colère et riche en bonté' },
        { id: 'patient', titre: 'Tu es patient', ref: '2 Pierre 3:9', question: 'Sur quoi t’attend-il encore, sans te lâcher ?', amorce: 'Tu as été patient avec moi' },
        { id: 'saint', titre: 'Tu es saint', ref: 'Ésaïe 6:3', question: 'Reste un instant en silence. Que change sa sainteté à ta façon de t’approcher ?', amorce: 'Tu es saint, et tu me laisses approcher' },
        { id: 'puissant', titre: 'Rien n’est trop difficile pour toi', ref: 'Jérémie 32:17', question: 'Quelle chose te paraît impossible ? Regarde d’abord celui qui a fait le ciel et la terre.', amorce: 'Rien n’est trop difficile pour toi' },
        { id: 'proche', titre: 'Tu es proche', ref: 'Psaumes 145:18', question: 'Quand l’as-tu senti près ? Et quand l’était-il sans que tu le sentes ?', amorce: 'Tu es près de moi quand je t’invoque' },
        { id: 'pere', titre: 'Tu es un Père', ref: 'Psaumes 103:13', question: 'Qu’est-ce qu’un bon père ferait pour toi ? Il le fait mieux encore.', amorce: 'Tu as pour moi la compassion d’un père' },
        { id: 'aime', titre: 'Tu m’as aimé le premier', ref: '1 Jean 4:19', question: 'Avant tout ce que tu as fait pour lui, il t’aimait. Laisse cette phrase faire son chemin.', amorce: 'Tu m’as aimé le premier' },
        { id: 'rocher', titre: 'Tu es mon rocher', ref: 'Psaumes 18:3', question: 'Sur quoi t’es-tu appuyé cette semaine qui a cédé ? Lui n’a pas bougé.', amorce: 'Tu es mon rocher, et tu n’as pas bougé' },
        { id: 'meme', titre: 'Tu ne changes pas', ref: 'Hébreux 13:8', question: 'Qu’est-ce qui a changé autour de toi ? Remercie-le de rester le même.', amorce: 'Tu es le même hier, aujourd’hui et pour toujours' },
        { id: 'createur', titre: 'Tu as tout créé', ref: 'Apocalypse 4:11', question: 'Qu’as-tu vu aujourd’hui qui vient de sa main ?', amorce: 'Tu es digne, car tu as créé toutes choses' }
      ]
    },
    {
      id: 'croix', nom: 'La croix', titre: 'Merci pour ce que Jésus a fait.',
      intro: 'Ce merci-là ne dépend pas de ta journée : c’est déjà accompli. Prends une grâce et reçois-la comme si tu l’entendais pour la première fois.',
      ouverture: 'Jean 3:16', libre: 'À la croix, tu as…',
      invitations: [
        { id: 'porte', titre: 'Il a porté mes péchés', ref: 'Ésaïe 53:5', question: 'Mets ton nom dans le verset, à la place de « nous ». Lis-le encore.', amorce: 'Tu as été blessé pour mes transgressions' },
        { id: 'pardon', titre: 'Je suis pardonné', ref: 'Éphésiens 1:7', question: 'Quel péché t’accusait ? Il est compris dans cette rémission.', amorce: 'J’ai en toi le pardon, selon la richesse de ta grâce' },
        { id: 'dette', titre: 'Ma dette est clouée à la croix', ref: 'Colossiens 2:14', question: 'Qu’essaies-tu encore de rembourser toi-même ?', amorce: 'Tu as effacé ce qui était contre moi et tu l’as cloué à la croix' },
        { id: 'condamnation', titre: 'Aucune condamnation', ref: 'Romains 8:1', question: 'Quelle voix te condamne encore ? Réponds-lui par ce verset.', amorce: 'Il n’y a plus de condamnation pour moi en toi' },
        { id: 'paix', titre: 'J’ai la paix avec Dieu', ref: 'Romains 5:1', question: 'Tu n’as pas à gagner sa paix. Remercie comme quelqu’un qui l’a déjà.', amorce: 'Tu m’as justifié, et j’ai la paix avec toi' },
        { id: 'enfant', titre: 'Je suis son enfant', ref: 'Jean 1:12', question: 'Qu’est-ce qu’un enfant ose que l’esclave n’ose pas ?', amorce: 'Tu m’as donné le droit d’être ton enfant' },
        { id: 'abba', titre: 'Je peux dire « Père »', ref: 'Galates 4:6', question: 'Dis-le à voix haute, sans rien ajouter : « Père. »', amorce: 'Ton Esprit dans mon cœur crie : Abba, Père' },
        { id: 'acces', titre: 'La porte est ouverte', ref: 'Hébreux 4:16', question: 'De quel secours as-tu besoin maintenant ? Tu peux venir avec assurance.', amorce: 'Je peux venir avec confiance au trône de la grâce' },
        { id: 'tenebres', titre: 'Il m’a délivré', ref: 'Colossiens 1:13', question: 'D’où t’a-t-il sorti ? Nomme-le.', amorce: 'Tu m’as délivré du pouvoir des ténèbres' },
        { id: 'esperance', titre: 'Une espérance vivante', ref: '1 Pierre 1:3', question: 'Qu’est-ce que la résurrection change à ta peur la plus profonde ?', amorce: 'Tu m’as fait renaître pour une espérance vivante' },
        { id: 'intercede', titre: 'Il intercède pour moi', ref: 'Hébreux 7:25', question: 'Pendant que tu pries, lui aussi prie pour toi.', amorce: 'Tu es toujours vivant pour intercéder pour moi' },
        { id: 'separer', titre: 'Rien ne me séparera', ref: 'Romains 8:38-39', question: 'Qu’as-tu craint qui puisse t’éloigner de lui ?', amorce: 'Rien ne pourra me séparer de ton amour' }
      ]
    },
    {
      id: 'jour', nom: 'Aujourd’hui', titre: 'Merci pour aujourd’hui.', special: 'aujourdhui',
      intro: 'Repasse ta journée heure par heure, du réveil jusqu’à maintenant. Les dons ordinaires comptent.',
      ouverture: 'Psaumes 103:2', libre: 'Aujourd’hui, merci pour…',
      invitations: [
        { id: 'sommeil', titre: 'Le repos et le réveil', ref: 'Psaumes 127:2', question: 'Comment as-tu dormi ? Et ce matin encore, tu t’es levé.', amorce: 'Tu m’as donné le repos et un jour de plus' },
        { id: 'pain', titre: 'Le pain de ce jour', ref: 'Matthieu 6:11', question: 'Qu’as-tu mangé ? Qui l’a préparé ?', amorce: 'Tu m’as donné le pain de ce jour' },
        { id: 'besoins', titre: 'Un toit, des vêtements, le nécessaire', ref: 'Matthieu 6:26', question: 'Qu’as-tu eu aujourd’hui sans même y penser ?', amorce: 'Tu as pourvu à mes besoins' },
        { id: 'sante', titre: 'Le corps et les forces', ref: 'Psaumes 103:3', question: 'Qu’est-ce que ton corps t’a permis de faire ? Où t’a-t-il relevé ?', amorce: 'Tu m’as soutenu dans mon corps et donné des forces' },
        { id: 'parole', titre: 'Une parole reçue', ref: 'Psaumes 119:105', question: 'Qu’as-tu lu ou entendu de lui aujourd’hui ?', amorce: 'Ta parole a éclairé mon chemin' },
        { id: 'travail', titre: 'Le travail et les études', ref: 'Colossiens 3:17', question: 'Qu’as-tu pu avancer ? Offre-le-lui.', amorce: 'Tu m’as donné de travailler et d’avancer' },
        { id: 'garde', titre: 'Sa protection', ref: 'Psaumes 121:8', question: 'Tes trajets, ta sortie, ton retour : de quoi as-tu été gardé, peut-être sans le savoir ?', amorce: 'Tu as gardé ma sortie et mon entrée' },
        { id: 'tentation', titre: 'Une issue dans la tentation', ref: '2 Thessaloniciens 3:3', question: 'Où aurais-tu pu tomber ? Où t’a-t-il relevé ou retenu ?', amorce: 'Tu as été fidèle pour me garder' },
        { id: 'don', titre: 'Une joie inattendue', ref: 'Jacques 1:17', question: 'Une rencontre, un message, un rire, un ciel : qu’est-ce qui était bon ?', amorce: 'Tout ce que j’ai reçu de bon vient de toi' },
        { id: 'temoin', titre: 'Une occasion de le faire connaître', ref: '2 Corinthiens 2:14', question: 'À qui as-tu pu parler de lui, servir, faire du bien ?', amorce: 'Tu t’es servi de moi pour te faire connaître' },
        { id: 'chambre', titre: 'Ce moment avec lui', ref: 'Psaumes 27:8', question: 'Tu es ici, à chercher sa face. Ce désir aussi est un cadeau.', amorce: 'Tu m’as donné le désir de chercher ta face' }
      ]
    },
    {
      id: 'personnes', nom: 'Des personnes', titre: 'Merci pour eux.', special: 'personnes',
      intro: 'Paul commençait ses lettres en remerciant pour des gens. Vois un visage, et demande-toi : qu’ai-je vu de Dieu en cette personne ?',
      ouverture: 'Philippiens 1:3', libre: 'Merci pour…',
      invitations: [
        { id: 'famille', titre: 'Ma famille', ref: 'Psaumes 68:7', question: 'Qu’as-tu reçu d’eux, même d’imparfait, dont Dieu s’est servi ?', amorce: 'Tu m’as fait du bien à travers ma famille' },
        { id: 'conducteurs', titre: 'Ceux qui me conduisent', ref: 'Hébreux 13:7', question: 'Qui t’a annoncé la Parole ? Quel trait de leur foi veux-tu imiter ?', amorce: 'Tu m’as donné des conducteurs qui m’annoncent ta parole' },
        { id: 'freres', titre: 'Mes frères et sœurs', ref: 'Éphésiens 1:16', question: 'Qui prie avec toi, porte avec toi, te reprend avec douceur ?', amorce: 'Je te rends grâces pour les frères et sœurs que tu m’as donnés' },
        { id: 'ami', titre: 'Un ami', ref: 'Proverbes 17:17', question: 'Qui est resté quand c’était difficile ?', amorce: 'Tu m’as donné un ami qui aime en tout temps' },
        { id: 'disciples', titre: 'Ceux que j’accompagne', ref: '2 Thessaloniciens 1:3', question: 'Qui grandit ? Qu’as-tu vu pousser dans sa foi ?', amorce: 'Tu fais grandir la foi de ceux que j’accompagne' },
        { id: 'ames', titre: 'Ceux à qui j’ai parlé de Jésus', ref: 'Philippiens 1:6', question: 'Qui a commencé à s’ouvrir ? Remercie pour ce qu’il a commencé.', amorce: 'Tu achèveras la bonne œuvre commencée en eux' },
        { id: 'difficile', titre: 'Celui qui m’est difficile', ref: 'Luc 6:28', question: 'Pense à une personne qui t’a blessé. Bénis-la, ne serait-ce que d’une phrase.', amorce: 'Je te remets celui qui m’est difficile, et je le bénis' },
        { id: 'autorites', titre: 'Ceux qui ont autorité', ref: '1 Timothée 2:1-2', question: 'Professeurs, responsables au travail, dirigeants : lequel nommeras-tu ?', amorce: 'Je te rends grâces pour ceux qui exercent une autorité sur moi' }
      ]
    },
    {
      id: 'pese', nom: 'Ce qui pèse', titre: 'Merci au milieu.', special: 'prive',
      intro: 'On ne remercie pas pour le mal. On remercie Dieu au milieu : pour sa présence, sa grâce, et ce qu’il peut faire de cela.',
      ouverture: '1 Thessaloniciens 5:18', libre: 'Même ici, merci parce que…',
      prive: { invite: 'Dis-lui ce qui pèse, sans l’arranger.', note: 'Privé : ce que tu écris ici n’est gardé nulle part et n’entre pas dans ton psaume.' },
      invitations: [
        { id: 'avec', titre: 'Tu es avec moi', ref: 'Ésaïe 41:10', question: 'Où as-tu le plus peur d’être seul ? Il est là.', amorce: 'Dans ce qui me pèse, tu es avec moi' },
        { id: 'grace', titre: 'Ta grâce me suffit', ref: '2 Corinthiens 12:9', question: 'Quelle faiblesse voudrais-tu cacher ? C’est là que sa puissance agit.', amorce: 'Ta grâce me suffit dans ma faiblesse' },
        { id: 'bien', titre: 'Tu peux changer le mal en bien', ref: 'Genèse 50:20', question: 'Tu ne vois pas encore comment. Peux-tu lui faire confiance pour cela ?', amorce: 'Même cela, tu peux le penser en bien' },
        { id: 'souci', titre: 'Tu prends soin de moi', ref: '1 Pierre 5:7', question: 'Quel souci gardes-tu dans les mains ? Pose-le maintenant.', amorce: 'Je rejette sur toi mon souci, car tu as soin de moi' },
        { id: 'larmes', titre: 'Tu comptes mes larmes', ref: 'Psaumes 56:9', question: 'Rien de ce que tu as pleuré ne lui a échappé.', amorce: 'Tu n’as perdu aucune de mes larmes' },
        { id: 'brise', titre: 'Tu es près du cœur brisé', ref: 'Psaumes 34:19', question: 'Qu’est-ce qui est cassé ? Laisse-le s’approcher.', amorce: 'Tu es près de mon cœur brisé' },
        { id: 'fatigue', titre: 'Tu me donnes du repos', ref: 'Matthieu 11:28', question: 'De quoi es-tu fatigué ? Viens tel quel.', amorce: 'Tu m’appelles à venir et tu me donnes du repos' },
        { id: 'paixgarde', titre: 'Ta paix me garde', ref: 'Philippiens 4:6-7', question: 'Transforme l’inquiétude en demande, avec un merci dedans.', amorce: 'Ta paix garde mon cœur et mes pensées' },
        { id: 'console', titre: 'Tu me consoles', ref: '2 Corinthiens 1:3-4', question: 'Qui pourras-tu consoler demain avec ce que tu reçois ?', amorce: 'Tu es le Dieu de toute consolation' },
        { id: 'esprit', titre: 'L’Esprit prie en moi', ref: 'Romains 8:26', question: 'Tu ne sais pas quoi demander ? Soupire devant lui, cela suffit.', amorce: 'Quand je ne sais que dire, ton Esprit intercède' },
        { id: 'epreuve', titre: 'L’épreuve produit quelque chose', ref: 'Jacques 1:2-3', question: 'Quelle patience est en train de naître en toi ?', amorce: 'Tu te sers de l’épreuve pour m’apprendre la patience' }
      ]
    },
    {
      id: 'avance', nom: 'D’avance', titre: 'Merci avant de voir.', special: 'sujets',
      intro: 'Devant le tombeau encore fermé, Jésus a remercié. Reprends ce que tu demandes, et remercie avant la réponse.',
      ouverture: 'Jean 11:41', libre: 'Merci d’avance pour…',
      invitations: [
        { id: 'entends', titre: 'Tu m’entends', ref: '1 Jean 5:14', question: 'Ta demande est-elle selon sa volonté ? Alors il écoute.', amorce: 'Je te rends grâces de ce que tu m’écoutes' },
        { id: 'impossible', titre: 'Rien ne t’est impossible', ref: 'Luc 1:37', question: 'Quelle demande n’oses-tu plus faire ? Refais-la.', amorce: 'Merci, car rien ne t’est impossible' },
        { id: 'avant', titre: 'Tu réponds avant mon cri', ref: 'Ésaïe 65:24', question: 'Il prépare peut-être déjà ce que tu n’as pas fini de demander.', amorce: 'Tu es déjà à l’œuvre pendant que je parle' },
        { id: 'acheve', titre: 'Tu achèveras', ref: 'Psaumes 138:8', question: 'Qu’est-ce qui est commencé et pas fini dans ta vie ?', amorce: 'Tu achèveras ce qui me concerne' },
        { id: 'fidele', titre: 'Tu le feras', ref: '1 Thessaloniciens 5:24', question: 'À quoi t’a-t-il appelé ? Celui qui appelle tient.', amorce: 'Tu es fidèle, toi qui m’appelles, et tu le feras' },
        { id: 'tarde', titre: 'Ta réponse viendra', ref: 'Habacuc 2:3', question: 'Qu’attends-tu depuis longtemps ?', amorce: 'Même si la réponse tarde, je l’attends de toi' },
        { id: 'avenir', titre: 'Tes pensées sont de paix', ref: 'Jérémie 29:11', question: 'Qu’est-ce qui t’inquiète dans les mois qui viennent ?', amorce: 'Tes pensées pour moi sont des pensées de paix' },
        { id: 'combat', titre: 'Tu combats pour moi', ref: 'Exode 14:14', question: 'Quel combat veux-tu cesser de mener seul ?', amorce: 'Tu combats pour moi, et je peux rester tranquille' }
      ]
    }
  ]
};
