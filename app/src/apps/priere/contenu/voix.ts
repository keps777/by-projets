// « Avec eux » : des prières de la Bible pour apprendre les siennes (spec §22).

export interface Voix { id: string; qui: string; quand: string; refs: string[]; amorces: string[] }

export const VOIX: Voix[] = [
  { id: 'notre-pere', qui: 'La prière que Jésus enseigne', quand: 'Quand tu ne sais pas par où commencer', refs: ['Matthieu 6:9-13'],
    amorces: ['Que ton nom soit sanctifié dans', 'Que ta volonté soit faite dans', 'Donne-moi aujourd’hui', 'Comme tu me remets mes dettes, je remets'] },
  { id: 'anne', qui: 'Anne', quand: 'Après une longue attente', refs: ['1 Samuel 2:1-2'],
    amorces: ['Mon cœur se réjouit en toi parce que', 'Tu as relevé', 'Il n’y a point d’autre que toi, car'] },
  { id: 'david', qui: 'David', quand: 'Quand tu donnes à ton tour', refs: ['1 Chroniques 29:13-14'],
    amorces: ['Tout vient de toi, même', 'Je célèbre ton nom pour', 'Je te rends ce que'] },
  { id: 'marie', qui: 'Marie', quand: 'Quand une promesse commence', refs: ['Luc 1:46-50'],
    amorces: ['Tu as regardé', 'Tu as fait pour moi', 'Ta miséricorde'] },
  { id: 'jonas', qui: 'Jonas', quand: 'Du fond de la détresse, avant d’en sortir', refs: ['Jonas 2:3', 'Jonas 2:10'],
    amorces: ['J’ai crié vers toi quand', 'Avant même d’être sorti, je te remercie de', 'La délivrance vient de toi, pour'] },
  { id: 'daniel', qui: 'Daniel', quand: 'Sous la pression, sans changer d’habitude', refs: ['Daniel 6:11'],
    amorces: ['Même maintenant, je te rends grâces pour', 'Garde-moi fidèle quand', 'Je ne veux pas cacher que'] },
  { id: 'simeon', qui: 'Siméon', quand: 'Quand tu as vu ce que tu attendais', refs: ['Luc 2:29-32'],
    amorces: ['Mes yeux ont vu', 'Tu avais préparé', 'Je peux être en paix parce que'] },
  { id: 'samaritain', qui: 'Le Samaritain guéri', quand: 'Quand tu as oublié de revenir', refs: ['Luc 17:15-16'],
    amorces: ['Je reviens te dire merci pour', 'Tu m’as guéri de', 'Je ne veux pas repartir sans'] },
  { id: 'jesus', qui: 'Jésus', quand: 'Quand tu ne comprends pas tout', refs: ['Matthieu 11:25', 'Jean 11:41-42'],
    amorces: ['Père, je te loue de', 'Tu as révélé', 'Je sais que tu m’entends toujours, alors'] },
  { id: 'paul', qui: 'Paul', quand: 'Pour tes frères et sœurs', refs: ['Éphésiens 1:16-18'],
    amorces: ['Je ne cesse de te rendre grâces pour', 'Donne-leur', 'Éclaire les yeux de leur cœur sur'] }
];
