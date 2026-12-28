<script lang="ts">
  // Ranger un épisode fait avec NotebookLM : le fichier téléchargé (50 Mo au plus), ou son lien de partage (spec §44).
  import Volet from '../../../ui/Volet.svelte';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { enregistrerMedia, VIDEO_MAX } from '../../../data/media.svelte.ts';
  import { ajouterEpisode } from '../depot.ts';
  import { estAdresse } from '../logique.ts';
  import type { Agent } from '../modele.ts';
  import { dateCourte } from '../textes.ts';

  let { agent, onfermer }: { agent: Agent; onfermer: () => void } = $props();
  let titre = $state((() => `${agent.nom} · ${dateCourte(aujourdhui(), true)}`)());
  let lien = $state('');
  let fichier = $state<File | null>(null);
  let occupe = $state(false);
  const tropLourd = $derived(!!fichier && fichier.size > VIDEO_MAX);
  const pret = $derived(!!titre.trim() && ((!!fichier && !tropLourd) || estAdresse(lien)) && !occupe);

  function choisir(e: Event) { fichier = (e.currentTarget as HTMLInputElement).files?.[0] ?? null; }

  async function ranger(e: SubmitEvent) {
    e.preventDefault();
    if (!pret) return;
    occupe = true;
    try {
      const media = fichier ? await enregistrerMedia(fichier, 'video') : null;
      ajouterEpisode(agent.id, { titre, media, lien: estAdresse(lien) ? lien : '' });
      dire('Épisode rangé');
      onfermer();
    } catch (err) {
      dire(err instanceof Error ? err.message : 'Impossible de garder le podcast');
    } finally { occupe = false; }
  }
</script>

<Volet ouvert {onfermer} label="Ajouter l’épisode">
  <form class="forme" onsubmit={ranger}>
    <h2>Ajouter l’épisode</h2>
    <label>Titre<input class="champ" bind:value={titre} maxlength="80" /></label>
    <label>Le podcast téléchargé (audio ou vidéo)<input class="champ" type="file" accept="audio/*,video/*" onchange={choisir} /></label>
    {#if tropLourd}<p class="rappel">Ce fichier dépasse 50 Mo. Choisis un format plus court dans NotebookLM, ou colle plutôt son lien de partage.</p>{/if}
    <label>Ou son lien de partage<input class="champ" type="url" inputmode="url" bind:value={lien} placeholder="https://…" autocomplete="off" /></label>
    <button type="submit" class="valider" disabled={!pret}>{occupe ? 'Rangement…' : 'Ranger l’épisode'}</button>
    <p class="rappel">Le podcast reste sur ton téléphone et se synchronise avec ton compte.</p>
  </form>
</Volet>
