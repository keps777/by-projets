<script lang="ts">
  import { a } from '../logique.ts';
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import type { Promesse } from '../modele.ts';
  import { ajouterPromesse, ecrirePromesse, retirerPromesse, rouvrir } from '../magasin.ts';

  let { promesse, nom, onfermer }: { promesse: Promesse | 'nouveau' | null; nom: string; onfermer: () => void } = $props();
  let texte = $state(''), jour = $state(''), sur = $state(false);
  const existant = $derived(promesse && promesse !== 'nouveau' ? promesse : null);
  $effect(() => {
    if (!promesse) return;
    untrack(() => { texte = existant?.texte ?? ''; jour = existant?.jour ?? ''; sur = false; });
  });
  function garder(e: Event) {
    e.preventDefault();
    if (!texte.trim()) return;
    if (existant) ecrirePromesse({ ...existant, texte: texte.trim(), jour: jour || undefined });
    else ajouterPromesse(texte, jour);
    onfermer();
  }
  function remettre() { if (existant) rouvrir(existant.id); onfermer(); }
  function effacer() {
    if (!sur) { sur = true; return; }
    if (existant) retirerPromesse(existant.id);
    onfermer();
  }
</script>

<Volet ouvert={!!promesse} {onfermer} label="Une promesse">
  <form class="form" onsubmit={garder}>
    <h2>{existant ? 'Cette promesse' : 'Une promesse'}</h2>
    <label>Ce que j’ai promis {a(nom)}<input class="champ" bind:value={texte} maxlength="140" autocomplete="off" /></label>
    <label>Pour quel jour (facultatif)<input class="champ" type="date" bind:value={jour} /></label>
    <button type="submit" class="valider" disabled={!texte.trim()}>{existant ? 'Enregistrer' : 'Ajouter'}</button>
    {#if existant?.tenue}<button type="button" class="lien" onclick={remettre}>Remettre à tenir</button>{/if}
    {#if existant}<button type="button" class="lien" onclick={effacer}>{sur ? 'Toucher encore pour supprimer' : 'Supprimer'}</button>{/if}
  </form>
</Volet>
