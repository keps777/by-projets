<script lang="ts">
  // « Prie ce que tu as vu » : les points en fiches, qu'on touche quand on les a priés ; la prière écrite reste possible (spec §21).
  import { LIVRES } from '@core/bible.ts';
  import { ajuste } from './ajuste.ts';
  import { enCours } from './etat.svelte.ts';
  import { aPrier, type Brouillon } from './modele.ts';

  let { b }: { b: Brouillon } = $props();
  const vus = $derived(aPrier(b.blocs));
  // On commence à la première fiche pas encore priée.
  let choisie = $state(Math.max(0, aPrier(enCours.b?.blocs ?? []).findIndex((v) => !enCours.b?.pries.includes(v.point.id))));
  const i = $derived(Math.min(choisie, Math.max(0, vus.length - 1)));
  const vu = $derived(vus[i]);
  const prie = $derived(!!vu && b.pries.includes(vu.point.id));
  let ecrit = $state(!!enCours.b?.priere);

  function toucher() {
    if (!vu) return;
    if (prie) { enCours.changer({ pries: b.pries.filter((x) => x !== vu.point.id) }); return; }
    const pries = [...b.pries, vu.point.id];
    enCours.changer({ pries });
    const apres = [...vus.keys()].map((k) => (i + 1 + k) % vus.length).find((k) => !pries.includes(vus[k].point.id));
    if (apres != null) choisie = apres;
  }
</script>

<h1>Prie ce que tu as vu</h1>
{#if vu}
  <div class="fiches">
    <span class="dessous un"></span><span class="dessous deux"></span>
    <button type="button" class="fiche" aria-pressed={prie} onclick={toucher}>
      <span class="tete"><span>{vu.ref}{vu.point.cle ? ' · ★' : ''}</span><span>{i + 1} sur {vus.length}</span></span>
      <span class="t">{vu.point.t}</span>
      <span class="pied">{prie ? 'Prié ✓' : 'Touche quand tu as prié'}</span>
    </button>
  </div>
  <div class="jalons">
    {#each vus as v, k (v.point.id)}
      <button type="button" class:prie={b.pries.includes(v.point.id)} aria-current={k === i ? 'true' : undefined} aria-label={`Point ${k + 1} sur ${vus.length}${b.pries.includes(v.point.id) ? ', prié' : ''}`} onclick={() => (choisie = k)}></button>
    {/each}
  </div>
{:else}
  <p class="discret rien">Réponds-Lui sur ce que tu as lu à {LIVRES[b.lecture.l].nom} {b.lecture.c}.</p>
{/if}

{#if ecrit}
  <label class="rubrique" for="rdqd-priere">Ta prière</label>
  <textarea id="rdqd-priere" class="champ" rows="4" value={b.priere} use:ajuste={b.priere} placeholder="Père…" oninput={(e) => enCours.changer({ priere: e.currentTarget.value })}></textarea>
{:else}
  <button type="button" class="lien gris ecrire" onclick={() => (ecrit = true)}>Écrire ma prière</button>
{/if}

<style>
  h1 { font-size: 36px; margin-top: 22px; }
  .fiches { position: relative; margin-top: 20px; padding-top: 30px; }
  .dessous { position: absolute; height: 190px; border-radius: 20px; }
  .dessous.un { left: 40px; right: 40px; top: 0; background: var(--cadre); border: 1px solid var(--trait); box-sizing: border-box; }
  .dessous.deux { left: 20px; right: 20px; top: 14px; background: var(--moyen); }
  .fiche { position: relative; display: flex; flex-direction: column; width: 100%; min-height: 220px; box-sizing: border-box; padding: 22px 26px 18px; border: 0; border-bottom: 5px solid var(--moyen); border-radius: 22px; background: var(--page); color: var(--page-encre); text-align: left; }
  .tete { display: flex; justify-content: space-between; gap: 12px; font-size: 12px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; }
  .t { flex: 1; margin: 18px 0; font-family: var(--serif); font-size: 29px; line-height: 1.22; white-space: pre-wrap; overflow-wrap: anywhere; }
  .pied { font-size: 13px; font-weight: 600; color: var(--page-doux); }
  .jalons { display: flex; flex-wrap: wrap; justify-content: center; margin-top: 6px; }
  .jalons button { position: relative; width: 42px; height: 44px; padding: 0; background: none; border: 0; }
  .jalons button::before { content: ''; position: absolute; left: 4px; right: 4px; top: 19px; height: 6px; border-radius: 3px; background: var(--trait); }
  .jalons button.prie::before { background: var(--encre); }
  .jalons button[aria-current]::before { background: var(--rouge); }
  .rien { margin-top: 16px; }
  .ecrire { min-height: 44px; }
  label { display: block; margin: 8px 0; }
</style>
