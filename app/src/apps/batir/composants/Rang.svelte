<script lang="ts">
  // Une ligne d'une carte : une case (facultative), un texte, une étiquette à droite.
  let { texte, coche, oncoche, onouvrir, etiquette = '', rouge = false, onetiquette, petit = '' }: {
    texte: string;
    /** Absent : pas de case. */
    coche?: boolean; oncoche?: () => void; onouvrir?: () => void;
    etiquette?: string; rouge?: boolean; onetiquette?: () => void; petit?: string;
  } = $props();
</script>

<div class="bt-rang-b">
  {#if coche !== undefined}
    <button type="button" class="bt-case-b" role="checkbox" aria-checked={coche} aria-label={texte} onclick={oncoche}><span>{coche ? '✓' : ''}</span></button>
  {/if}
  <button type="button" class="bt-texte" onclick={onouvrir ?? oncoche}>{texte}{#if petit}<small>{petit}</small>{/if}</button>
  {#if etiquette}
    {#if onetiquette}<button type="button" class="bt-etat" class:rouge onclick={onetiquette}>{etiquette}</button>
    {:else}<span class="bt-etat" class:rouge>{etiquette}</span>{/if}
  {/if}
</div>
