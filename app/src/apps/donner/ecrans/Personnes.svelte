<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { personnes } from '../depot.ts';
  import { initiale } from '../modele.ts';
  import { onglets } from '../onglets.ts';

  const gens = $derived(personnes());
</script>

<Coque titre="Tout le monde" retour="/donner" onglets={onglets('auj')} action={{ label: 'Ajouter une personne', onclick: () => routeur.aller('/donner/personne/nouvelle') }}>
  <div class="dn-pile">
    {#each gens as p (p.id)}
      <a class="dn-carte dn-ligne" href={`/donner/personne/${p.id}`}>
        <span class="dn-rond" aria-hidden="true">{initiale(p.prenom)}</span>
        <span class="dn-corps"><span class="dn-titre">{p.prenom}</span>{#if p.lien}<span class="dn-sous">{p.lien}</span>{/if}</span>
      </a>
    {:else}
      <p class="dn-vide">Personne encore.</p>
    {/each}
  </div>
</Coque>
