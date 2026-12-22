<script lang="ts">
  import { ecrireProjet, supprimerProjet } from '../depot.ts';
  import type { ProjetFiche } from '../modele.ts';

  let { projet, fermer }: { projet?: ProjetFiche; fermer: () => void } = $props();
  // svelte-ignore state_referenced_locally
  const p = projet;
  let titre = $state(p?.titre ?? '');
  let detail = $state(p?.detail ?? '');
  let total = $state<number | null>(p?.total ?? null);
  let fait = $state<number | null>(p?.fait ?? 0);
  let echeance = $state(p?.echeance ?? '');
  let sur = $state(false);

  function enregistrer(e: SubmitEvent): void {
    e.preventDefault();
    if (!titre.trim()) return;
    const t = total && total > 0 ? Math.round(total) : null;
    ecrireProjet({ titre: titre.trim(), detail: detail.trim(), total: t, fait: t ? Math.min(t, Math.max(0, Math.round(fait ?? 0))) : 0, echeance: echeance || null }, p?.id);
    fermer();
  }
</script>

<form onsubmit={enregistrer}>
  <label>Le projet<input class="champ" bind:value={titre} maxlength="60" autocomplete="off" placeholder="Lire Luc avec un ami" /></label>
  <label>Précision<input class="champ" bind:value={detail} maxlength="80" autocomplete="off" placeholder="Chapitre par chapitre" /></label>
  <div class="duo">
    <label>Étapes (facultatif)<input class="champ" type="number" inputmode="numeric" min="0" max="999" bind:value={total} /></label>
    <label>Déjà faites<input class="champ" type="number" inputmode="numeric" min="0" max="999" bind:value={fait} /></label>
  </div>
  <label>Échéance (facultatif)<input class="champ" type="date" bind:value={echeance} /></label>
  <button type="submit" class="noir" disabled={!titre.trim()}>Enregistrer</button>
</form>
{#if p}
  <button type="button" class="lien gris" onclick={() => { if (!sur) { sur = true; return; } supprimerProjet(p.id); fermer(); }}>{sur ? 'Confirmer la suppression' : 'Supprimer le projet'}</button>
{/if}

<style>
  .duo { display: flex; gap: 10px; }
  .duo label { flex: 1; min-width: 0; }
</style>
