<script lang="ts">
  // Une grâce en dix secondes : une phrase, et elle entre dans le psaume du jour.
  import { tick } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { ajouterLigne, cleLibre } from '../magasin.svelte.ts';
  import { phraseLibre } from '../logique.ts';
  import { ui } from '../etat.svelte.ts';

  let texte = $state('');
  let champ = $state<HTMLInputElement>();
  $effect(() => { if (ui.rapide) { texte = ''; void tick().then(() => champ?.focus()); } });

  function deposer(e: Event) {
    e.preventDefault();
    const phrase = phraseLibre(texte);
    if (!phrase) return;
    ajouterLigne({ cle: cleLibre('rapide'), texte: phrase });
    ui.rapide = false;
    dire('Ajouté à ton psaume du jour.');
  }
</script>

<Volet ouvert={ui.rapide} onfermer={() => (ui.rapide = false)} label="Une grâce en 10 secondes">
  <form onsubmit={deposer}>
    <h2>Merci pour quoi ?</h2>
    <input class="champ" aria-label="Ta grâce" placeholder="Une phrase suffit" enterkeyhint="done" bind:this={champ} bind:value={texte} />
    <button type="submit" class="noir" disabled={!texte.trim()}>Déposer</button>
  </form>
</Volet>

<style>
  form { display: flex; flex-direction: column; gap: 14px; }
  h2 { margin: 0; font-size: 28px; }
</style>
