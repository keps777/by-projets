<script lang="ts">
  // Un message que je relis, puis que je partage moi-même : l'application n'envoie rien.
  import { dans } from '../logique.ts';
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { messageDe } from '../chemin.ts';
  import type { Promesse } from '../modele.ts';

  let { promesse, nom, onfermer }: { promesse: Promesse | null; nom: string; onfermer: () => void } = $props();
  let texte = $state('');
  $effect(() => { if (promesse) { const p = promesse; untrack(() => { texte = messageDe(p, aujourdhui()); }); } });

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

<Volet ouvert={!!promesse} {onfermer} label={`Prévenir ${dans(nom)}`}>
  <form class="form" onsubmit={(e) => { e.preventDefault(); partager(); }}>
    <h2>Prévenir {dans(nom)}</h2>
    <label>Mon message<textarea class="champ" rows="4" bind:value={texte} maxlength="500"></textarea></label>
    <button type="submit" class="valider" disabled={!texte.trim()}>Partager</button>
  </form>
</Volet>
