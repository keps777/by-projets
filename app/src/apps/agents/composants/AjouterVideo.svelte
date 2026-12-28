<script lang="ts">
  // Mettre la vidéo téléchargée de NotebookLM dans un épisode existant (50 Mo au plus) : elle se lit ensuite dans l'application.
  import { dire } from '../../../ui/toast.svelte.ts';
  import { enregistrerMedia, VIDEO_MAX } from '../../../data/media.svelte.ts';
  import { modifierEpisode } from '../depot.ts';
  import type { Episode } from '../modele.ts';

  let { episode }: { episode: Episode } = $props();
  let occupe = $state(false);
  async function choisir(e: Event) {
    const f = (e.currentTarget as HTMLInputElement).files?.[0];
    if (!f) return;
    if (f.size > VIDEO_MAX) { dire('Vidéo trop lourde (50 Mo au plus) : choisis le format Court dans NotebookLM'); return; }
    occupe = true;
    try { modifierEpisode(episode.id, { media: await enregistrerMedia(f, 'video') }); dire('Vidéo rangée dans l’app'); }
    catch (err) { dire(err instanceof Error ? err.message : 'Impossible de garder la vidéo'); }
    finally { occupe = false; }
  }
</script>

<label class="ajouter">
  <input type="file" accept="video/*" onchange={choisir} disabled={occupe} />
  <span>{occupe ? 'Rangement…' : 'Mettre la vidéo dans l’app'}</span>
</label>

<style>
  .ajouter { display: inline-flex; align-items: center; min-height: 48px; padding: 0 18px; border-radius: 24px; border: 1px solid currentColor; font-size: 15px; font-weight: 600; cursor: pointer; }
  .ajouter input { position: absolute; width: 1px; height: 1px; opacity: 0; }
</style>
