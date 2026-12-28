<script lang="ts">
  // Conclure : le bilan, les engagements et le temps prié (spec §39.4). Rien ne part sans le bouton.
  import { onDestroy } from 'svelte';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { ajuster } from '../composants/ajuster.ts';
  import Liste from '../composants/Liste.svelte';
  import { secondes } from '../cours.ts';
  import { cloturer, dejaNotee, minutesPriees, modifier, retraite } from '../depot.ts';
  import { dureeTexte, etatDe, jourLong } from '../logique.ts';

  let { id }: { id: string } = $props();
  const r = $derived(retraite(id));

  const depart = (() => {
    const x = retraite(id);
    return { bilan: x?.bilan ?? '', minutes: x ? minutesPriees(x) : 0, noter: !!x && !x.close, total: x ? Math.round(secondes(x, Date.now(), 'priere') / 60) : 0 };
  })();
  let bilan = $state(depart.bilan);
  let noter = $state(depart.noter);
  let minutes = $state<number | null>(depart.minutes || null);

  const notee = $derived(!!r && dejaNotee(r));
  const close = $derived(!!r && etatDe(r) === 'close');
  const ecrire = () => { if (r && bilan.trim() !== r.bilan) modifier(id, { bilan: bilan.trim() }); };
  onDestroy(ecrire);
  $effect(() => { if (!r) routeur.aller('/retraites', true); });

  function conclure() {
    // En sortie de retraite, la fiche prend la place de cet écran ; venu de la fiche, on y revient.
    const enSortie = !!r?.cours && !close;
    ecrire();
    cloturer(id, noter && !notee ? minutes ?? 0 : null);
    if (enSortie) routeur.aller(`/retraites/fiche/${id}`, true);
    else routeur.retour(`/retraites/fiche/${id}`);
  }
  const action = $derived({ label: close ? 'Enregistrer le bilan' : 'Clôturer la retraite', onclick: conclure });
</script>

{#if r}
  <Coque titre="Conclure" surtitre={jourLong(r.jour)} retour="/retraites/fiche/{id}" {action}>
    {#if r.recus.length}
      <h2 class="rubrique r-etiq premier">Ce que j’ai reçu</h2>
      <Liste items={r.recus} onchange={(l) => modifier(id, { recus: l })} nom="Note" />
    {/if}

    <label class="r-champ">Qu’est-ce que Dieu m’a montré ?
      <textarea class="champ" rows="5" bind:value={bilan} onblur={ecrire} use:ajuster></textarea>
    </label>

    <h2 class="rubrique r-etiq">Mes engagements</h2>
    <Liste items={r.engagements} onchange={(l) => modifier(id, { engagements: l })} nom="Engagement" ajout="Je m’engage à…" cochable />

    <h2 class="rubrique r-etiq">Temps prié</h2>
    {#if notee && r.saisie}
      <p>{dureeTexte(r.saisie.minutes)} · déjà noté au point PA</p>
    {:else}
      <label class="coche"><input type="checkbox" bind:checked={noter} /> Noter au point PA</label>
      {#if noter}
        <label class="minutes">Minutes <input class="champ" type="number" inputmode="numeric" min="0" max="1440" bind:value={minutes} />
          <span class="discret">{minutes && minutes > 0 ? dureeTexte(minutes) : ''}</span></label>
        {#if depart.total > depart.minutes}<p class="discret">Le chrono a compté {dureeTexte(depart.total)}. Proposé : pas plus que le temps prévu.</p>{/if}
        <p class="discret">Déjà noté avec Prier ? Décoche.</p>
      {/if}
    {/if}
  </Coque>
{/if}

<style>
  .premier { margin-top: 0; }
  .r-champ textarea { font-family: var(--serif); font-size: 19px; }
  .coche { display: flex; align-items: center; gap: 12px; min-height: 48px; font-size: 16px; }
  .coche input { width: 24px; height: 24px; accent-color: var(--encre); }
  .minutes { display: flex; align-items: center; gap: 12px; margin: 6px 0 10px; }
  .minutes input { width: 110px; min-height: 48px; }
</style>
