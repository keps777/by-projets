<script lang="ts">
  // « Et toi ? » : un pas précis, aujourd'hui ou demain (spec §21).
  import { ajuste } from './ajuste.ts';
  import { enCours } from './etat.svelte.ts';
  import { tousLesPoints, type Brouillon, type Quand } from './modele.ts';

  let { b }: { b: Brouillon } = $props();
  const propositions = $derived(tousLesPoints(b.blocs).filter((v) => v.point.g === 'obeir'));
  const QUANDS: [Quand, string][] = [['aujourdhui', 'Aujourd’hui'], ['demain', 'Demain']];
  const noter = () => { if (b.etape !== 3) enCours.changer({ etape: 3 }); };
</script>

<h2 id="rdqd-toi">Et toi ?</h2>
<section class="r-carte pas">
  <label for="rdqd-pas">Un pas précis</label>
  <textarea id="rdqd-pas" rows="2" value={b.pas} use:ajuste={b.pas} placeholder="Qu’est-ce que tu vas faire ?" onfocus={noter} oninput={(e) => enCours.changer({ pas: e.currentTarget.value })}></textarea>
  {#if propositions.length}
    <div class="reprises">
      {#each propositions as p (p.point.id)}<button type="button" class="puce" onclick={() => enCours.changer({ pas: p.point.t })}>Reprendre : {p.point.t}</button>{/each}
    </div>
  {/if}
  <div class="quands" role="group" aria-label="Quand">
    {#each QUANDS as [id, nom] (id)}<button type="button" aria-pressed={b.quand === id} onclick={() => enCours.changer({ quand: id })}>{nom}</button>{/each}
  </div>
</section>
<p class="discret">{b.pas.trim() ? 'Il sera ajouté à tes obéissances du jour.' : 'Rien à noter ? Dis simplement Amen.'}</p>

<style>
  h2 { font-size: 32px; margin: 28px 0 14px; }
  .pas { padding: 16px 20px; margin-bottom: 10px; }
  label { display: block; font-size: 12px; color: var(--gris); }
  textarea { display: block; width: 100%; box-sizing: border-box; min-height: 56px; margin-top: 4px; padding: 4px 0 10px; border: 0; border-bottom: 1px solid var(--trait); border-radius: 0; background: none; resize: none; overflow: hidden; font-family: var(--serif); font-size: 23px; line-height: 1.3; color: var(--encre); caret-color: var(--rouge); }
  textarea::placeholder { color: var(--gris); }
  textarea:focus-visible { outline: none; border-bottom: 2px solid var(--encre); }
  .reprises { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
  .reprises .puce { min-height: 44px; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .quands { display: flex; gap: 8px; margin-top: 14px; }
  .quands button { flex: 1; min-height: 44px; border-radius: 12px; border: 1px solid var(--trait); background: none; font-size: 14px; font-weight: 600; color: var(--encre); }
  .quands button[aria-pressed='true'] { background: var(--encre); border-color: var(--encre); color: var(--papier); }
</style>
