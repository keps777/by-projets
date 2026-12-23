<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { PASSAGES } from '../passages.ts';
</script>

<Coque titre="Lire et prier" surtitre="La prière et le jeûne" retour="/jeuner">
  <div class="pile">
    {#each PASSAGES as p, i (p.ref)}
      <a class="carte" href="/jeuner/lire/{i}"><span class="titre-carte">{p.titre}</span><span class="sous">{p.ref} ›</span></a>
    {/each}
  </div>
</Coque>
