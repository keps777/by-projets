<script lang="ts">
  // Les deux cahiers côte à côte : dans l'onglet « Actions de grâce » et dans le Cahier (spec §22).
  import Couverture from './Couverture.svelte';
  import { CAHIERS, compte, livreDe } from '../cahiers.ts';
</script>

<nav class="deux" aria-label="Mes deux cahiers">
  {#each CAHIERS as c (c.cle)}
    {@const l = livreDe(c)}
    <a href="/priere/livre/{c.cle}" aria-label="{l?.titre ?? c.titre} : {compte(c, l?.pages ?? 0)}">
      <Couverture titre={l?.titre ?? c.titre} couleur={l?.couleur ?? c.couleur} />
      <small>{compte(c, l?.pages ?? 0)}</small>
    </a>
  {/each}
</nav>

<style>
  .deux { flex: none; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin: 16px auto; width: 100%; max-width: 320px; }
  a { display: flex; flex-direction: column; gap: 8px; align-items: center; color: var(--encre); text-decoration: none; }
  small { font-size: 12px; color: var(--gris); text-align: center; }
</style>
