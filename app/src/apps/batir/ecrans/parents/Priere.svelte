<script lang="ts">
  // Prier pour eux : mes sujets pour chacun, cochés quand j'ai prié ; les exaucés en bas.
  import { moisDe } from '@core/dates.ts';
  import Coque from '../../../commun/Coque.svelte';
  import { aujourdhui } from '../../../../data/temps.svelte.ts';
  import Feuillet from '../../composants/Feuillet.svelte';
  import type { Saisir } from '../../composants/feuillet.ts';
  import Rang from '../../composants/Rang.svelte';
  import { porter, priees, sujets } from '../../depot.ts';
  import { jourEnMots } from '../../logique.ts';
  import { TITRE_PARENTS } from '../../magasin.ts';
  import type { Qui } from '../../modele.ts';
  import { onglets } from '../../onglets.ts';
  import { concerne, leMien, priesCeMois, suivis } from '../../parents.ts';
  import { familleDesParents } from '../../parents-depot.ts';
  import { saisirSujet } from './saisies.ts';

  const auj = $derived(aujourdhui());
  const famille = $derived(familleDesParents());
  const les = $derived(suivis(famille));
  const tous = $derived(sujets.tous().filter((s) => s.pour === 'eux').sort((a, b) => a.cree.localeCompare(b.cree)));
  const ouverts = $derived(tous.filter((s) => !s.exauce));
  const exauces = $derived(tous.filter((s) => s.exauce));
  const mois = $derived(priees().filter((p) => moisDe(p.jour) === moisDe(auj)).length);
  /** Une carte par parent suivi, puis « les deux » ; avec un seul, tout ce qui le concerne est dans sa carte. */
  const cartes = $derived.by((): { titre: string; qui?: Qui; liste: typeof ouverts }[] => {
    const pour = (q: Qui) => `Pour ${leMien(famille, q)}`;
    if (!les.length) return [{ titre: 'Pour mes parents', liste: ouverts }];
    if (les.length === 1) return [{ titre: pour(les[0]), qui: les[0], liste: ouverts.filter((s) => concerne(s, les[0])) }];
    return [...les.map((q) => ({ titre: pour(q), qui: q, liste: ouverts.filter((s) => s.qui === q) })), { titre: 'Pour les deux', liste: ouverts.filter((s) => !s.qui) }];
  });
  let saisie = $state<Saisir | null>(null);
</script>

<Coque relief surtitre={TITRE_PARENTS} titre="La prière" action={{ label: 'Un sujet de prière', onclick: () => (saisie = saisirSujet(famille)) }} onglets={onglets('priere')}>
  <p class="discret bt-intro">{priesCeMois(mois)}</p>
  {#each cartes as c (c.titre)}
    <h2>{c.titre}</h2>
    <section class="epaisse" aria-label={c.titre}>
      {#each c.liste as s (s.id)}<Rang texte={s.texte} coche={s.porte.includes(auj)} oncoche={() => porter(s.id)} onouvrir={() => (saisie = saisirSujet(famille, s))} />{/each}
      <button type="button" class="bt-ajout" onclick={() => (saisie = saisirSujet(famille, undefined, c.qui))}>+ Ajouter un sujet</button>
    </section>
  {/each}

  {#if exauces.length}
    <h2>Exaucés</h2>
    <section class="epaisse" aria-label="Exaucés">
      {#each exauces as s (s.id)}<Rang texte={s.texte} petit={jourEnMots(s.exauce!, auj)} onouvrir={() => (saisie = saisirSujet(famille, s))} />{/each}
    </section>
  {/if}
</Coque>

<Feuillet {saisie} onfermer={() => (saisie = null)} />
