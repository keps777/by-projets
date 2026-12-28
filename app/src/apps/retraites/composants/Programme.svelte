<script lang="ts">
  // Composer le programme : sorte, titre, durée, ordre, retrait et ajout de blocs (spec §39.2).
  import { nouvelId } from '@core/ids.ts';
  import { dureeTexte, heureTexte, horaires } from '../logique.ts';
  import { GENRES, LISTE_GENRES, type Bloc, type Genre } from '../modele.ts';
  import Supprimer from './Supprimer.svelte';

  let { heure, blocs, onchange }: { heure: number; blocs: Bloc[]; onchange: (b: Bloc[]) => void } = $props();
  const lignes = $derived(horaires(heure, blocs));

  const changer = (id: string, champs: Partial<Bloc>) => onchange(blocs.map((b) => (b.id === id ? { ...b, ...champs } : b)));
  const pas = (m: number) => (m < 60 ? 5 : m < 180 ? 15 : 30);
  const moins = (m: number) => Math.max(5, m - pas(m - 1));
  const plus = (m: number) => Math.min(720, m + pas(m));
  function deplacer(i: number, d: -1 | 1) {
    const n = [...blocs];
    [n[i], n[i + d]] = [n[i + d], n[i]];
    onchange(n);
  }
  const ajouter = (genre: Genre) => onchange([...blocs, { id: nouvelId(), genre, titre: GENRES[genre].nom, minutes: 30 }]);
</script>

<ol class="filets">
  {#each lignes as l, i (l.bloc.id)}
    <li aria-label="Bloc {i + 1}">
      <div class="haut">
        <span class="quand">{heureTexte(l.debut)}</span>
        <input class="titre" aria-label="Titre du bloc" placeholder={GENRES[l.bloc.genre].nom} value={l.bloc.titre}
          onchange={(e) => changer(l.bloc.id, { titre: e.currentTarget.value.trim() })} />
      </div>
      <div class="bas">
        <select aria-label="Sorte de bloc" value={l.bloc.genre} onchange={(e) => changer(l.bloc.id, { genre: e.currentTarget.value as Genre })}>
          {#each LISTE_GENRES as g (g)}<option value={g}>{GENRES[g].nom}</option>{/each}
        </select>
        <div class="temps">
          <button type="button" aria-label="Moins long" onclick={() => changer(l.bloc.id, { minutes: moins(l.bloc.minutes) })}>−</button>
          <span>{dureeTexte(l.bloc.minutes)}</span>
          <button type="button" aria-label="Plus long" onclick={() => changer(l.bloc.id, { minutes: plus(l.bloc.minutes) })}>+</button>
        </div>
      </div>
      <div class="outils">
        <button type="button" aria-label="Monter le bloc" disabled={i === 0} onclick={() => deplacer(i, -1)}>↑</button>
        <button type="button" aria-label="Descendre le bloc" disabled={i === blocs.length - 1} onclick={() => deplacer(i, 1)}>↓</button>
        <span class="fin"><Supprimer texte="Retirer" confirmer="Toucher encore pour retirer" onconfirme={() => onchange(blocs.filter((b) => b.id !== l.bloc.id))} /></span>
      </div>
    </li>
  {/each}
</ol>

<p class="rubrique ajout">Ajouter un bloc</p>
<div class="ajouter" role="group" aria-label="Ajouter un bloc">
  {#each LISTE_GENRES as g (g)}<button type="button" class="puce" onclick={() => ajouter(g)}>+ {GENRES[g].nom}</button>{/each}
</div>

<style>
  ol { list-style: none; margin: 0; padding: 0; }
  li { padding: 12px 0 4px; }
  .haut, .bas, .outils { display: flex; align-items: center; gap: 10px; }
  .quand { flex: none; width: 58px; font-size: 14px; color: var(--gris); font-variant-numeric: tabular-nums; }
  .titre { flex: 1; min-width: 0; min-height: 44px; border: 0; background: none; color: var(--encre); font: inherit; font-size: 17px; font-weight: 600; padding: 0; }
  .bas { justify-content: space-between; margin-top: 4px; }
  select { min-height: 44px; padding: 0 10px; border-radius: 12px; border: 1px solid var(--trait); background: var(--carte-papier); color: var(--encre); font: inherit; font-size: 16px; }
  .temps { display: flex; align-items: center; gap: 6px; }
  .temps span { min-width: 68px; text-align: center; font-variant-numeric: tabular-nums; }
  .temps button, .outils > button { width: 44px; height: 44px; border-radius: 12px; border: 1px solid var(--trait); background: none; color: var(--encre); font-size: 20px; }
  .outils { margin-top: 6px; }
  .outils > button { border: 0; font-size: 18px; }
  .outils > button:disabled { opacity: 0.25; }
  .fin { margin-left: auto; }
  .ajout { margin: 22px 0 8px; }
  .ajouter { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .ajouter .puce { min-height: 48px; border-radius: 14px; }
</style>
