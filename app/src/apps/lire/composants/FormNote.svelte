<script lang="ts">
  // Prendre une note : son type, son texte, sa page. Sert en séance, sur la fiche et au carnet.
  import { TYPES, type TypeNote } from '../logique.ts';

  let { page = null, type = null, texte = '', avecPage = true, bouton = 'Garder la note', onenregistrer }: {
    page?: number | null; type?: TypeNote | null; texte?: string; avecPage?: boolean; bouton?: string;
    onenregistrer: (n: { type: TypeNote; texte: string; page: number | null }) => void;
  } = $props();

  // svelte-ignore state_referenced_locally
  let t = $state<TypeNote | null>(type);
  // svelte-ignore state_referenced_locally
  let x = $state(texte);
  // svelte-ignore state_referenced_locally
  let p = $state(page ? String(page) : '');

  function garder() {
    if (!t || !x.trim()) return;
    const n = parseInt(p, 10);
    onenregistrer({ type: t, texte: x.trim(), page: n > 0 ? n : null });
    t = type; x = ''; p = page ? String(page) : '';
  }
</script>

<div class="forme">
  <div class="types" role="group" aria-label="Type de note">
    {#each TYPES as y (y.id)}
      <button type="button" class="puce" aria-pressed={t === y.id} onclick={() => (t = t === y.id && !x.trim() ? null : y.id)}>{y.nom}</button>
    {/each}
  </div>
  {#if t}
    <textarea class="champ" rows="3" bind:value={x} aria-label="Texte de la note" placeholder={TYPES.find((y) => y.id === t)?.invite}></textarea>
    <div class="bas">
      {#if avecPage}<label>Page <input class="champ" inputmode="numeric" bind:value={p} aria-label="Page de la note" /></label>{/if}
      <button type="button" class="garder" disabled={!x.trim()} onclick={garder}>{bouton}</button>
    </div>
  {/if}
</div>

<style>
  .forme { display: flex; flex-direction: column; gap: 10px; }
  .types { display: grid; grid-template-columns: repeat(4, auto); justify-content: space-between; gap: 6px; }
  .types .puce { min-height: 44px; border-radius: 22px; padding: 0 12px; }
  .bas { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  label { display: flex; align-items: center; gap: 8px; font-size: 14px; color: var(--gris); }
  label input { width: 76px; min-height: 44px; }
  .garder { margin-left: auto; min-height: 44px; padding: 0 18px; border-radius: 22px; border: 1px solid var(--encre); background: none; color: var(--encre); font-size: 15px; font-weight: 600; white-space: nowrap; }
  .garder:disabled { opacity: 0.35; }
</style>
