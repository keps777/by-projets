<script lang="ts">
  // Corriger le contenu d'une note : type, texte, page, fil.
  import { TYPES, type TypeNote } from '../logique.ts';
  import ChoixFil from './ChoixFil.svelte';

  let { type, texte, page = null, fil = '', fils, onenregistrer }: {
    type: TypeNote; texte: string; page?: number | null; fil?: string; fils: string[];
    onenregistrer: (n: { type: TypeNote; texte: string; page: number | null; fil: string | null }) => void;
  } = $props();

  // svelte-ignore state_referenced_locally
  let t = $state<TypeNote>(type);
  // svelte-ignore state_referenced_locally
  let x = $state(texte);
  // svelte-ignore state_referenced_locally
  let p = $state(page ? String(page) : '');
  // svelte-ignore state_referenced_locally
  let f = $state(fil);

  function garder() {
    if (!x.trim()) return;
    const n = parseInt(p, 10);
    onenregistrer({ type: t, texte: x.trim(), page: n > 0 ? n : null, fil: f || null });
  }
</script>

<div class="champs">
  <div class="l-pilules" role="group" aria-label="Type de note">
    {#each TYPES as y (y.id)}<button type="button" class="l-pilule" aria-pressed={t === y.id} onclick={() => (t = y.id)}>{y.nom}</button>{/each}
  </div>
  <textarea class="champ" rows="4" bind:value={x} aria-label="Texte de la note"></textarea>
  <label>Page <input class="champ" inputmode="numeric" bind:value={p} aria-label="Page de la note" /></label>
  <ChoixFil {fils} bind:valeur={f} />
  <button type="button" class="l-valider" disabled={!x.trim()} onclick={garder}>Enregistrer</button>
</div>
