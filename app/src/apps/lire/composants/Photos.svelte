<script lang="ts">
  // Les photos d'une note : en prendre ou en choisir, les voir, les retirer.
  import { enregistrerMedia, preparerImage } from '../../../data/media.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Vignette from './Vignette.svelte';

  let { ids = $bindable(), occupe = $bindable(false) }: { ids: string[]; occupe?: boolean } = $props();
  let champ: HTMLInputElement | undefined = $state();

  async function ajouter(fichiers: FileList | null) {
    occupe = true;
    for (const f of Array.from(fichiers ?? [])) {
      try { ids = [...ids, await enregistrerMedia(await preparerImage(f), 'image')]; }
      catch (e) { dire(e instanceof Error ? e.message : 'Image illisible'); }
    }
    occupe = false;
  }
</script>

{#if ids.length}
  <ul>
    {#each ids as id, i (id)}
      <li><Vignette {id} grande /><button type="button" aria-label="Retirer la photo {i + 1}" onclick={() => (ids = ids.filter((x) => x !== id))}>✕</button></li>
    {/each}
  </ul>
{/if}
<button type="button" class="ajouter" disabled={occupe} onclick={() => champ?.click()}>{occupe ? 'Ajout…' : '+ Photo ou image'}</button>
<input bind:this={champ} type="file" accept="image/*" multiple hidden aria-label="Choisir des photos" onchange={(e) => { void ajouter(e.currentTarget.files); e.currentTarget.value = ''; }} />

<style>
  ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
  li { position: relative; }
  li button { position: absolute; top: 8px; right: 8px; width: 40px; height: 40px; border-radius: 20px; border: 1px solid var(--trait); background: var(--papier); color: var(--encre); font-size: 16px; }
  .ajouter { min-height: 52px; width: 100%; border-radius: 16px; border: 1px dashed var(--gris); background: none; color: var(--encre); font: 600 15px var(--sans); }
</style>
