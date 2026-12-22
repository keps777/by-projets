<script lang="ts">
  // « Ton psaume » : les mercis d'un jour, chacun suivi du refrain du Psaume 136.
  import { OUVERTURE, REFRAIN } from '../contenu.ts';
  import type { Ligne } from '../modele.ts';
  let { lignes, choisir }: { lignes: Ligne[]; choisir?: (l: Ligne) => void } = $props();
</script>

<div class="page">
  <span class="feuillet un" aria-hidden="true"></span><span class="feuillet deux" aria-hidden="true"></span>
  <div class="carte texte">
    <p class="ligne">{OUVERTURE}</p>
    <p class="refrain">{REFRAIN}</p>
    <p class="ref">Psaume 136:1</p>
    <ul>
      {#each lignes as l (l.cle)}
        <li>
          {#if choisir}
            <button type="button" onclick={() => choisir(l)}><span class="ligne">{l.texte},</span><span class="refrain">{REFRAIN}</span></button>
          {:else}
            <span class="ligne">{l.texte},</span><span class="refrain">{REFRAIN}</span>
          {/if}
        </li>
      {/each}
    </ul>
  </div>
</div>

<style>
  .page { position: relative; flex: none; padding-bottom: 16px; }
  .feuillet { position: absolute; bottom: 0; left: 28px; right: 28px; height: 40px; border: 1px solid var(--trait); border-radius: 16px; }
  .deux { left: 14px; right: 14px; bottom: 8px; background: var(--papier); }
  .texte { position: relative; padding: 20px 22px; }
  p { margin: 0; }
  .ligne { display: block; font-family: var(--serif); font-size: 21px; line-height: 1.28; overflow-wrap: anywhere; }
  .refrain { display: block; margin-top: 3px; font-family: var(--serif); font-style: italic; font-size: 15px; color: var(--gris); }
  .ref { margin: 3px 0 0; font-size: 11px; color: var(--moyen); }
  ul { list-style: none; margin: 14px 0 0; padding: 0; border-top: 1px solid var(--trait); }
  li { margin-top: 16px; }
  button { width: 100%; background: none; border: 0; padding: 0; text-align: left; color: inherit; }
</style>
