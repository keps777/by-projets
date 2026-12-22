<script lang="ts">
  import { corrigerHeures } from './etat.svelte.ts';
  import type { Rencontre } from './modele.ts';

  let { r }: { r: Rencontre } = $props();
  const champ = (m: number | null) => (m == null ? '' : `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
  const minutes = (t: string) => { const [h, m] = t.split(':').map(Number); return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : null; };
  let de = $state<string | null>(null), a = $state<string | null>(null);

  function changer() {
    const x = minutes(de ?? champ(r.debut)), y = minutes(a ?? champ(r.fin));
    if (x != null && y != null) corrigerHeures(r, x, y);
  }
</script>

<div class="heures">
  <label>Début<input type="time" class="champ" value={champ(r.debut)} onchange={(e) => { de = e.currentTarget.value; changer(); }} /></label>
  <label>Fin<input type="time" class="champ" value={champ(r.fin)} onchange={(e) => { a = e.currentTarget.value; changer(); }} /></label>
</div>

<style>
  .heures { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 8px 0 16px; }
  label { display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: var(--gris); min-width: 0; }
  input { min-height: 46px; min-width: 0; -webkit-appearance: none; appearance: none; }
</style>
