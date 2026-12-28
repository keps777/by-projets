<script lang="ts">
  // Un épisode : la vidéo gardée sur l'appareil (ou retéléchargée), sinon le lien de partage.
  import { urlMedia } from '../../../data/media.svelte.ts';
  import type { Episode } from '../modele.ts';

  let { episode, onvu }: { episode: Episode; onvu: () => void } = $props();
  let url = $state<string | null>(null);
  let introuvable = $state(false);
  $effect(() => {
    const m = episode.media;
    if (!m) return;
    void urlMedia(m).then((u) => { url = u; introuvable = !u; });
  });
</script>

{#if episode.media}
  {#if url}
    <!-- svelte-ignore a11y_media_has_caption -->
    <video class="video" src={url} controls playsinline preload="metadata" onplay={onvu}></video>
  {:else if introuvable}<p class="discret">Podcast introuvable sur cet appareil.</p>
  {:else}<p class="discret">Chargement du podcast…</p>{/if}
{/if}
{#if episode.lien}<a class="lien" href={episode.lien} target="_blank" rel="noopener" onclick={onvu}>Écouter dans NotebookLM</a>{/if}

<style>
  .video { display: block; width: 100%; max-height: 60vh; border-radius: 16px; background: #000; margin: 8px 0; }
</style>
