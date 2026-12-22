<script lang="ts">
  import { ajuste } from './ajuste.ts';
  import { enCours } from './etat.svelte.ts';
  import { aPrier, tousLesPoints, type Brouillon, type Quand } from './modele.ts';

  let { b }: { b: Brouillon } = $props();
  const propositions = $derived(tousLesPoints(b.blocs).filter((v) => v.point.g === 'obeir'));
  const vu = $derived(aPrier(b.blocs).at(-1));
  const QUANDS: [Quand, string][] = [['aujourdhui', 'Aujourd’hui'], ['demain', 'Demain']];
</script>

<h2>Et toi ?</h2>
{#if vu}<p class="vu">Tu as vu ({vu.ref}) : « {vu.point.t} »</p>{/if}
<label class="rubrique" for="rdqd-pas">Qu’est-ce que tu vas faire avec ça ?</label>
<textarea id="rdqd-pas" class="champ" rows="3" value={b.pas} use:ajuste={b.pas} placeholder="Une seule chose, précise." oninput={(e) => enCours.changer({ pas: e.currentTarget.value })}></textarea>
{#if propositions.length}
  <div class="filets">
    {#each propositions as p (p.point.id)}<button type="button" class="rang" onclick={() => enCours.changer({ pas: p.point.t })}><span>{p.point.t}</span><span class="discret">Reprendre</span></button>{/each}
  </div>
{/if}
<div class="quands" role="group" aria-label="Quand">
  {#each QUANDS as [id, nom] (id)}<button type="button" class="puce" aria-pressed={b.quand === id} onclick={() => enCours.changer({ quand: id })}>{nom}</button>{/each}
</div>
<p class="discret">{b.pas.trim() ? 'Il sera ajouté à tes obéissances du jour.' : 'Rien à noter ? Dis simplement Amen.'}</p>

<style>
  h2 { font-size: 34px; margin-bottom: 10px; }
  .vu { font-family: var(--serif); font-size: 18px; line-height: 1.45; margin-bottom: 20px; }
  label { display: block; margin-bottom: 8px; }
  .quands { display: flex; gap: 8px; margin: 14px 0; }
  .quands .puce { min-height: 44px; }
  .rang { color: var(--encre); }
</style>
