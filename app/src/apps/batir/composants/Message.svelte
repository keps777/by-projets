<script lang="ts">
  // Un message que je relis, puis que j'envoie moi-même : l'application n'envoie rien et ne garde aucun numéro ici.
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { dire } from '../../../ui/toast.svelte.ts';

  export interface Brouillon { titre: string; texte: string; note?: string; autres?: { nom: string; faire: (texte: string) => void }[] }
  let { brouillon, onfermer }: { brouillon: Brouillon | null; onfermer: () => void } = $props();
  let texte = $state('');
  $effect(() => { if (brouillon) { const b = brouillon; untrack(() => { texte = b.texte; }); } });

  async function partager() {
    try {
      if (navigator.share) await navigator.share({ text: texte.trim() });
      else { await navigator.clipboard.writeText(texte.trim()); dire('Message copié'); }
      onfermer();
    } catch (e) {
      if ((e as Error).name !== 'AbortError') dire('Partage impossible : copie le texte à la main');
    }
  }
</script>

<Volet ouvert={!!brouillon} {onfermer} label={brouillon?.titre ?? ''}>
  {#if brouillon}
    <div class="form">
      <h2>{brouillon.titre}</h2>
      <p>{brouillon.note ?? 'Relis et corrige : rien ne part sans toi.'}</p>
      <label>Mon message<textarea class="champ" rows="8" bind:value={texte} maxlength="2000"></textarea></label>
      <a class="valider bt-envoi" href={`https://wa.me/?text=${encodeURIComponent(texte.trim())}`} target="_blank" rel="noopener">Ouvrir WhatsApp</a>
      <button type="button" class="lien" onclick={partager}>Partager autrement</button>
      {#each brouillon.autres ?? [] as a (a.nom)}<button type="button" class="lien" onclick={() => { a.faire(texte); onfermer(); }}>{a.nom}</button>{/each}
    </div>
  {/if}
</Volet>

<style>
  .bt-envoi { display: flex; align-items: center; justify-content: center; text-decoration: none; }
</style>
