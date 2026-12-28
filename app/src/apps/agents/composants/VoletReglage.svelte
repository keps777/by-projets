<script lang="ts">
  // Régler un agent : son nom, son rythme, ses sources, sa consigne de vidéo, son notebook (spec §44).
  import Volet from '../../../ui/Volet.svelte';
  import { regler, remettre } from '../depot.ts';
  import { estAdresse } from '../logique.ts';
  import { consigneVideo } from '../prompts.ts';
  import type { Agent } from '../modele.ts';
  import { rythmeMots } from '../textes.ts';
  import Supprimer from './Supprimer.svelte';

  let { agent, onfermer }: { agent: Agent; onfermer: () => void } = $props();
  const de = (() => agent)();
  let nom = $state(de.nom);
  let rythme = $state(de.rythme);
  let sources = $state(de.sources.join('\n'));
  let consigne = $state(de.consigne);
  let notebook = $state(de.notebook);
  const RYTHMES = [1, 3, 7, 14, 30];
  const liste = $derived(sources.split(/\s+/).map((s) => s.trim()).filter(Boolean));
  const fausses = $derived(liste.filter((s) => !estAdresse(s)));

  function garder(e: SubmitEvent) {
    e.preventDefault();
    if (!nom.trim()) return;
    regler(agent.id, { nom: nom.trim(), rythme, sources: liste.filter(estAdresse), consigne: consigne.trim() === consigneVideo({ ...agent, nom: nom.trim() }) ? '' : consigne.trim(), notebook: estAdresse(notebook) ? notebook.trim() : '' });
    onfermer();
  }
</script>

<Volet ouvert {onfermer} label="Régler {agent.nom}">
  <form class="forme" onsubmit={garder}>
    <h2>Régler {agent.nom}</h2>
    <label>Nom de l’agent<input class="champ" bind:value={nom} maxlength="24" autocomplete="off" /></label>
    <h3>Une veille attendue</h3>
    <div class="puces" role="group" aria-label="Rythme">
      {#each RYTHMES as r (r)}<button type="button" class="puce" aria-pressed={rythme === r} onclick={() => (rythme = r)}>{rythmeMots(r)}</button>{/each}
    </div>
    {#if agent.genre === 'veille'}
      <label>Sources (une adresse par ligne)<textarea class="champ" rows="4" bind:value={sources} placeholder="https://www.youtube.com/@…"></textarea></label>
      {#if fausses.length}<p class="rappel">Pas une adresse : {fausses.join(', ')}. Elle ne sera pas gardée.</p>{/if}
    {/if}
    <label>Consigne de la vidéo<textarea class="champ" rows="5" bind:value={consigne}></textarea></label>
    <label>Adresse de son notebook<input class="champ" type="url" inputmode="url" bind:value={notebook} placeholder="https://notebooklm.google.com/notebook/…" autocomplete="off" /></label>
    <button type="submit" class="valider" disabled={!nom.trim()}>Enregistrer</button>
    <Supprimer texte="Revenir au réglage de départ" confirmer="Toucher encore : nom, sources et consigne de départ" onconfirme={() => { remettre(agent.id); onfermer(); }} />
  </form>
</Volet>
