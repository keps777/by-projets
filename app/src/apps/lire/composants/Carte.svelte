<script lang="ts">
  // Une carte : un signe dans un rond, une petite ligne, une ligne en caractères de livre, et ce qu'on peut en faire.
  import type { Snippet } from 'svelte';
  let { signe = '', sur = '', titre, href = '', onclick, droite, marque, nom = '' }: {
    signe?: string; sur?: string; titre: string; href?: string; onclick?: () => void;
    /** Contenu à droite (un « › » quand la carte mène ailleurs). */
    droite?: Snippet; marque?: Snippet; nom?: string;
  } = $props();
</script>

{#snippet corps()}
  {#if marque}{@render marque()}{:else if signe}<span class="l-rond" aria-hidden="true">{signe}</span>{/if}
  <span class="l-corps">{#if sur}<span class="l-sur">{sur}</span>{/if}<span class="l-titre">{titre}</span></span>
{/snippet}

{#if href}
  <a class="l-carte" {href} aria-label={nom || undefined}>{@render corps()}{#if droite}{@render droite()}{:else}<span class="l-chevron" aria-hidden="true">›</span>{/if}</a>
{:else if onclick}
  <button type="button" class="l-carte" {onclick} aria-label={nom || undefined}>{@render corps()}{#if droite}{@render droite()}{/if}</button>
{:else}
  <div class="l-carte">{@render corps()}{#if droite}{@render droite()}{/if}</div>
{/if}
