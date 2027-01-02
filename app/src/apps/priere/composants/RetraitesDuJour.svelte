<script lang="ts">
  // Les retraites du jour : un rond par retraite, et le bouton qui lance la suivante (spec §22).
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { ajouterRetraiteFaite, completerRetraites, retirerRetraiteAjoutee, retraitesAjoutees, retraitesDu } from '../retraites-ll.svelte.ts';
  import { diteRetraites } from '../retraites.ts';
  import { lancerRetraite } from '../chrono.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';

  const jour = $derived(aujourdhui());
  const r = $derived(retraitesDu(jour));
  const faites = $derived(r?.parJour.get(jour) ?? 0);
  const total = $derived([...(r?.parJour.values() ?? [])].reduce((s, n) => s + n, 0));
  const ajoutees = $derived(retraitesAjoutees(jour));
  $effect(() => completerRetraites(jour));
  function dejaFaite() { if (ajouterRetraiteFaite(jour)) dire(`Retraite de ${r!.minutes} min ajoutée`); }
</script>

{#if r}
  <section class="carte" aria-label="Retraites du jour">
    <p class="tete"><span class="rubrique">Retraites de {r.minutes} min</span><b class="sf">{faites} / {r.nombre}</b></p>
    <div class="ronds" role="img" aria-label={diteRetraites(faites, r.nombre)}>
      {#each { length: r.nombre } as _, i (i)}<span class:faite={i < faites} class:suivante={i === faites}>{i < faites ? '✓' : i + 1}</span>{/each}
    </div>
    <p class="total">{total > 1 ? `${total} retraites faites` : `${total} retraite faite`} en tout</p>
    <button type="button" class="lancer" onclick={() => lancerRetraite(r.minutes)}>
      {faites < r.nombre ? `Commencer la retraite ${faites + 1}` : 'Une retraite de plus'} · {r.minutes} min
    </button>
    <button type="button" class="deja" onclick={dejaFaite}>+ Ajouter une retraite déjà faite</button>
    {#if ajoutees.length}<button type="button" class="retirer" onclick={() => retirerRetraiteAjoutee(jour)}>Retirer la dernière ajoutée à la main</button>{/if}
  </section>
{/if}

<style>
  section { flex: none; margin-top: 10px; }
  .tete { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin: 0 0 10px; }
  .tete b { font-family: var(--serif); font-weight: 500; font-size: 36px; line-height: 1; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .ronds { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; justify-items: center; }
  .ronds span { width: 46px; height: 46px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; border-radius: 50%; border: 1px solid var(--moyen); font-size: 15px; color: var(--gris); }
  .ronds .faite { background: var(--encre); border-color: var(--encre); color: var(--papier); font-weight: 700; }
  .ronds .suivante { border: 2.5px solid var(--rouge); color: var(--encre); font-weight: 700; }
  .total { margin: 12px 0 0; text-align: center; font-size: 14px; color: var(--gris); font-variant-numeric: tabular-nums; }
  .deja { width: 100%; min-height: 46px; margin-top: 8px; border-radius: 16px; border: 1px dashed var(--gris); background: none; color: var(--encre); font: 600 15px var(--sans); }
  .retirer { display: block; margin: 8px auto 0; background: none; border: 0; padding: 6px; color: var(--gris); font: 14px var(--sans); text-decoration: underline; text-underline-offset: 3px; }
  .lancer { width: 100%; min-height: 50px; margin-top: 14px; border-radius: 16px; border: 1.5px solid var(--encre); background: none; color: var(--encre); font: 600 16px var(--sans); }
</style>
