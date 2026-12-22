<script lang="ts">
  import { MOI } from '../modele.ts';
  let { gens }: { gens: { id: string; prenom: string }[] } = $props();
</script>

<span class="pastilles" aria-label={gens.map((g) => g.prenom).join(', ')} role="img">
  {#each gens.slice(0, 6) as g (g.id)}<span class="pastille" class:moi={g.id === MOI}>{g.prenom.charAt(0).toUpperCase()}</span>{/each}
  {#if gens.length > 6}<span class="pastille">+{gens.length - 6}</span>{/if}
</span>
