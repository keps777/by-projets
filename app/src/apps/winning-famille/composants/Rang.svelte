<script lang="ts">
  // Une rangée en carte : une icône (ou une date), un titre, une ligne discrète.
  import Icone from './Icone.svelte';
  let { icone = '', haut = '', bas = '', titre, sous = '', droite = '›', href = '', onclick }: {
    icone?: string; haut?: string; bas?: string; titre: string; sous?: string; droite?: string; href?: string; onclick?: () => void;
  } = $props();
</script>

{#snippet dedans()}
  {#if haut}<span class="date"><b>{haut}</b>{bas}</span>{:else}<span class="rond"><Icone nom={icone} /></span>{/if}
  <span class="mots"><span class="t">{titre}</span>{#if sous}<span class="s">{sous}</span>{/if}</span>
  {#if droite}<span class="d">{droite}</span>{/if}
{/snippet}

{#if href}<a class="carte rang-carte" {href}>{@render dedans()}</a>
{:else}<button type="button" class="carte rang-carte" {onclick}>{@render dedans()}</button>{/if}

<style>
  .rang-carte { display: flex; align-items: center; gap: 14px; width: 100%; padding: 12px 16px; text-align: left; }
  .rond, .date { width: 46px; height: 46px; flex-shrink: 0; border-radius: 23px; background: var(--cadre); display: flex; align-items: center; justify-content: center; }
  .date { flex-direction: column; border-radius: 12px; font-size: 11px; color: var(--gris); line-height: 1.1; }
  .date b { font-family: var(--serif); font-weight: 500; font-size: 20px; color: var(--encre); }
  .mots { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .t { font-size: 16px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .s { font-size: 13px; color: var(--gris); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .d { font-size: 14px; color: var(--gris); white-space: nowrap; }
</style>
