<script lang="ts">
  // La rangée des initiales, avec « Autre » pour ajouter quelqu'un sans quitter l'écran.
  import { ecrirePersonne, nouveau, personnes } from '../depot.ts';
  import { initiale, LIENS } from '../modele.ts';
  import Picto from './Picto.svelte';

  let { choix = $bindable(null), facultatif = false }: { choix?: string | null; facultatif?: boolean } = $props();
  const gens = $derived(personnes());
  let ajout = $state(false);
  let prenom = $state('');
  let lien = $state('');

  function ajouter() {
    if (!prenom.trim()) return;
    choix = ecrirePersonne({ id: nouveau(), prenom, lien }).id;
    ajout = false; prenom = ''; lien = '';
  }
</script>

<div class="dn-avatars" role="group" aria-label="Pour qui">
  {#each gens as p (p.id)}
    <button type="button" class="dn-avatar" aria-label={p.prenom} aria-pressed={choix === p.id} onclick={() => (choix = facultatif && choix === p.id ? null : p.id)}>
      <span class="dn-lettre">{initiale(p.prenom)}</span><span class="dn-nom">{p.prenom}</span>
    </button>
  {/each}
  <button type="button" class="dn-avatar" aria-label="Une autre personne" aria-expanded={ajout} onclick={() => (ajout = !ajout)}>
    <span class="dn-lettre autre"><Picto nom="plus" /></span><span class="dn-nom">Autre</span>
  </button>
</div>

{#if ajout}
  <div class="nouvelle">
    <input class="champ" placeholder="Prénom" aria-label="Prénom" maxlength="40" bind:value={prenom} />
    <input class="champ" placeholder="Lien : pasteur, mentor…" aria-label="Lien" maxlength="40" list="dn-liens" bind:value={lien} />
    <datalist id="dn-liens">{#each LIENS as l (l)}<option value={l}></option>{/each}</datalist>
    <button type="button" class="puce" disabled={!prenom.trim()} onclick={ajouter}>Ajouter cette personne</button>
  </div>
{/if}

<style>
  .dn-lettre.autre { border-style: dashed !important; border-color: var(--gris) !important; }
  .nouvelle { display: flex; flex-direction: column; gap: 8px; margin-top: 10px; }
  .puce:disabled { opacity: 0.4; }
</style>
