<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { maintenantLocal } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { heure, nomJour, nomMois, quantieme } from '../dates.ts';
  import { ecrireMot, mots, projets, supprimerMot } from '../depot.ts';
  import { GENRES, type Genre } from '../modele.ts';

  let { id = '' }: { id?: string } = $props();

  const initial = (() => mots().find((m) => m.id === id))();
  const demande = routeur.params.get('genre') as Genre | null;
  let genre = $state<Genre>(initial?.genre ?? (GENRES.some((g) => g.id === demande) ? demande! : 'demande'));
  let texte = $state(initial?.texte ?? '');
  let projetId = $state(initial?.projetId ?? routeur.params.get('projet') ?? '');
  let suppression = $state(false);

  const moment = $derived(initial ?? maintenantLocal());
  const tous = $derived(projets());

  function garder() {
    ecrireMot(texte, genre, tous.some((p) => p.id === projetId) ? projetId : null, initial?.id);
    routeur.aller('/jeuner/cahier', true);
  }
  function supprimer() {
    if (!suppression) { suppression = true; return; }
    supprimerMot(id);
    routeur.aller('/jeuner/cahier', true);
  }
</script>

<div class="ecrire">
  <Coque titre={String(quantieme(moment.jour))} surtitre={`${nomJour(moment.jour)} · ${nomMois(moment.jour)} · ${heure(moment.minutes)}`}
    retour="/jeuner/cahier" action={{ label: 'Garder dans le cahier', onclick: garder, desactive: !texte.trim() }}
    secondaire={initial ? { label: suppression ? 'Confirmer la suppression' : 'Supprimer', onclick: supprimer } : null}>
    <div class="choix" role="group" aria-label="Genre">
      {#each GENRES as g (g.id)}<button type="button" aria-pressed={genre === g.id} onclick={() => (genre = g.id)}>{g.nom}</button>{/each}
    </div>
    <textarea aria-label="Ton texte" placeholder={GENRES.find((g) => g.id === genre)!.invite} rows="7" maxlength="2000" bind:value={texte}></textarea>
    {#if tous.length}
      <label class="pour">Pour
        <select class="champ" bind:value={projetId}>
          <option value="">aucun projet</option>
          {#each tous as p (p.id)}<option value={p.id}>{p.intention}</option>{/each}
        </select>
      </label>
    {/if}
  </Coque>
</div>

<style>
  .ecrire :global(.coque > .defile > header h1) { font-size: 88px; line-height: 0.9; }
  textarea { box-sizing: border-box; width: 100%; margin-top: 16px; padding: 0 22px; border: 1px solid var(--trait); border-radius: 16px; resize: vertical; color: var(--encre); font-family: var(--serif); font-size: 23px; line-height: 48px; min-height: 340px; background: var(--carte-papier) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='48'%3E%3Cpath d='M0 47.5H8' stroke='%23808080' stroke-opacity='.3'/%3E%3C/svg%3E") local; }
  .pour { display: flex; align-items: center; gap: 12px; margin-top: 14px; font-size: 15px; }
  .pour select { flex: 1; min-width: 0; }
</style>
