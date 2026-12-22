<script lang="ts">
  import type { Snippet } from 'svelte';
  // Une ligne en carte : pastille, titre, précision, valeur ; lien ou bouton.
  let { titre, sous = '', valeur = '', href = '', onclick, label, pastille, serif = false }: {
    titre: string; sous?: string; valeur?: string; href?: string; onclick?: () => void; label?: string; pastille?: Snippet; serif?: boolean;
  } = $props();
</script>

{#snippet contenu()}
  {#if pastille}<span class="pastille" aria-hidden="true">{@render pastille()}</span>{/if}
  <span class="corps">
    <span class="nom" class:serif-titre={serif}>{titre}</span>
    {#if sous}<span class="sous">{sous}</span>{/if}
  </span>
  {#if valeur}<span class="valeur">{valeur}</span>{/if}
{/snippet}

{#if href}
  <a class="carte rang-carte" {href} aria-label={label}>{@render contenu()}</a>
{:else}
  <button type="button" class="carte rang-carte" {onclick} aria-label={label}>{@render contenu()}</button>
{/if}
