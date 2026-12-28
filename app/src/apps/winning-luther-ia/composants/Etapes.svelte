<script lang="ts">
  // Le chemin d'une personne : cinq pas reliés ; on touche celui où elle en est.
  import { rangEtape } from '../logique.ts';
  import { ETAPES, type Etape } from '../modele.ts';

  let { etape, onchoisir }: { etape: Etape; onchoisir: (e: Etape) => void } = $props();
</script>

<ol class="chemin" aria-label="Où en est la personne">
  {#each ETAPES as e, i (e.cle)}
    <li class:passe={i < rangEtape(etape)}>
      <button type="button" aria-pressed={e.cle === etape} onclick={() => onchoisir(e.cle)}><span class="rond" aria-hidden="true">{i < rangEtape(etape) ? '✓' : i + 1}</span>{e.nom}</button>
    </li>
  {/each}
</ol>

<style>
  .chemin { list-style: none; margin: 0 0 8px; padding: 0; }
  li { position: relative; }
  li:not(:last-child)::after { content: ''; position: absolute; left: 17px; top: 42px; bottom: -6px; width: 2px; background: var(--trait); }
  li.passe:not(:last-child)::after { background: var(--encre); }
  button { display: flex; align-items: center; gap: 14px; width: 100%; min-height: 48px; padding: 6px 0; background: none; border: 0; text-align: left; font-size: 16px; color: var(--gris); }
  .rond { flex: none; width: 36px; height: 36px; box-sizing: border-box; border-radius: 18px; border: 1px solid var(--trait); display: flex; align-items: center; justify-content: center; font-size: 14px; background: var(--papier); }
  .passe button { color: var(--encre); }
  .passe .rond { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  button[aria-pressed='true'] { color: var(--encre); font-weight: 700; }
  button[aria-pressed='true'] .rond { background: var(--rouge); border-color: var(--rouge); color: var(--sur-rouge); box-shadow: 0 4px 0 var(--rouge-3); }
</style>
