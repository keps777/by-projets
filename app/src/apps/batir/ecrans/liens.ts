// Les écrans de chaque lien, par chemin (spec §36).
import type { Component } from 'svelte';
import type { Genre } from '../modele.ts';
import Dirigeant from './dirigeant/Aujourdhui.svelte';
import Consignes from './dirigeant/Consignes.svelte';
import Rencontres from './dirigeant/Rencontres.svelte';
import Honorer from './dirigeant/Honorer.svelte';
import Codisciple from './codisciple/Aujourdhui.svelte';
import Defis from './codisciple/Defis.svelte';
import Franchise from './codisciple/Franchise.svelte';
import Priere from './codisciple/Priere.svelte';
import Compagne from './compagne/Aujourdhui.svelte';
import Preparer from './compagne/Preparer.svelte';
import Questions from './compagne/Questions.svelte';
import Etapes from './compagne/Etapes.svelte';
import Parents from './parents/Aujourdhui.svelte';
import PriereParents from './parents/Priere.svelte';
import HonorerParents from './parents/Honorer.svelte';
import Souvenirs from './parents/Souvenirs.svelte';

export const LIENS: Record<Genre, Record<string, Component>> = {
  dirigeant: { '': Dirigeant, consignes: Consignes, rencontres: Rencontres, honorer: Honorer },
  codisciple: { '': Codisciple, defis: Defis, franchise: Franchise, priere: Priere },
  compagne: { '': Compagne, preparer: Preparer, questions: Questions, etapes: Etapes },
  parents: { '': Parents, priere: PriereParents, honorer: HonorerParents, souvenirs: Souvenirs }
};
