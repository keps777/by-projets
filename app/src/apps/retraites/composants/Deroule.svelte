<script lang="ts">
  // Le programme, bloc par bloc, avec les heures. Pendant la retraite : toucher un bloc y va.
  import { dureeTexte, heureTexte, horaires } from '../logique.ts';
  import { GENRES, type Bloc } from '../modele.ts';

  let { heure, blocs, actuel = '', onchoisir = undefined }: { heure: number; blocs: Bloc[]; actuel?: string; onchoisir?: (id: string) => void } = $props();
  const lignes = $derived(horaires(heure, blocs));
</script>

<ol class="filets" aria-label="Programme">
  {#each lignes as l (l.bloc.id)}
    <li>
      <svelte:element this={onchoisir ? 'button' : 'div'} type={onchoisir ? 'button' : undefined} role={onchoisir ? 'button' : undefined} class="ligne" class:ici={l.bloc.id === actuel}
        aria-current={l.bloc.id === actuel ? 'step' : undefined} onclick={onchoisir ? () => onchoisir(l.bloc.id) : undefined}>
        <span class="quand">{heureTexte(l.debut)}</span>
        <span class="quoi"><b>{l.bloc.titre || GENRES[l.bloc.genre].nom}</b><small>{GENRES[l.bloc.genre].nom}</small></span>
        <span class="combien">{dureeTexte(l.bloc.minutes)}</span>
      </svelte:element>
    </li>
  {/each}
</ol>

<style>
  ol { list-style: none; margin: 0; padding: 0; }
  .ligne { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 56px; padding: 8px 0; background: none; border: 0; text-align: left; color: var(--encre); font: inherit; }
  .quand { flex: none; width: 58px; font-size: 14px; color: var(--gris); font-variant-numeric: tabular-nums; }
  .quoi { flex: 1; min-width: 0; display: flex; flex-direction: column; overflow-wrap: anywhere; }
  b { font-weight: 600; font-size: 16px; }
  small, .combien { font-size: 13px; color: var(--gris); }
  .ici .quand, .ici b { color: var(--rouge); }
</style>
