<script lang="ts">
  // La file des étapes : cocher, corriger, retirer, ajouter.
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { jourProche } from '../dates.ts';
  import { ajouterEtape, corrigerEtape, poserExemple, retirerEtape } from '../depot.ts';
  import { REFUS, ressembleAUnNumero } from '../garde.ts';
  import type { Etape, Papier } from '../modele.ts';

  let { papier }: { papier: Papier } = $props();
  const auj = $derived(aujourdhui());
  const courante = $derived(papier.etapes.find((e) => !e.faitLe)?.id);
  let ouvert = $state('');
  let nom = $state('');
  let avant = $state('');
  let erreur = $state('');

  function ouvrir(e?: Etape): void {
    ouvert = e?.id ?? 'nouvelle';
    nom = e?.nom ?? '';
    avant = e?.avant ?? '';
    erreur = '';
  }

  function garder(ev: SubmitEvent): void {
    ev.preventDefault();
    if (!nom.trim()) { erreur = 'Nomme cette étape.'; return; }
    if (ressembleAUnNumero(nom)) { erreur = REFUS; return; }
    if (ouvert === 'nouvelle') ajouterEtape(papier.id, nom, avant || null);
    else corrigerEtape(papier.id, ouvert, { nom: nom.trim(), avant: avant || null });
    ouvert = '';
  }
</script>

{#snippet formulaire()}
  <form class="champs" onsubmit={garder}>
    <label>Étape<input class="champ" bind:value={nom} autocomplete="off" /></label>
    <label>Avant le (facultatif)<input class="champ" type="date" bind:value={avant} /></label>
    {#if erreur}<p class="erreur" role="alert">{erreur}</p>{/if}
    <div class="actions">
      <button type="submit" class="puce" aria-pressed="true">Garder l’étape</button>
      <button type="button" class="lien gris" onclick={() => (ouvert = '')}>Annuler</button>
      {#if ouvert !== 'nouvelle'}<button type="button" class="lien gris" onclick={() => { retirerEtape(papier.id, ouvert); ouvert = ''; }}>Retirer l’étape</button>{/if}
    </div>
  </form>
{/snippet}

{#if papier.etapes.length}
  <ol class="file">
    {#each papier.etapes as e, i (e.id)}
      <li class:faite={e.faitLe} class:ici={e.id === courante}>
        <button type="button" class="rond" aria-pressed={!!e.faitLe} aria-label="{e.faitLe ? 'Décocher' : 'Cocher'} : {e.nom}" onclick={() => corrigerEtape(papier.id, e.id, { faitLe: e.faitLe ? null : auj })}><span>{e.faitLe ? '✓' : i + 1}</span></button>
        {#if ouvert === e.id}{@render formulaire()}
        {:else}
          <button type="button" class="texte" onclick={() => ouvrir(e)}>
            <span class="nom">{e.nom}</span>
            <span class="discret">{e.faitLe ? `Fait le ${jourProche(e.faitLe, auj)}` : e.avant ? `Avant le ${jourProche(e.avant, auj)}` : 'À faire'}</span>
          </button>
        {/if}
      </li>
    {/each}
  </ol>
{:else}
  <p class="discret">Aucune étape encore. Écris les tiennes, ou pars d’un exemple général à adapter d’après le site officiel.</p>
  <button type="button" class="puce" onclick={() => poserExemple(papier.id)}>Partir d’un exemple</button>
{/if}

{#if ouvert === 'nouvelle'}{@render formulaire()}
{:else}<button type="button" class="lien" onclick={() => ouvrir()}>Ajouter une étape</button>{/if}

<style>
  .file { margin: 0 0 8px; padding: 0; list-style: none; }
  li { position: relative; display: flex; gap: 14px; padding-bottom: 18px; }
  li:not(:last-child)::before { content: ''; position: absolute; left: 21px; top: 44px; bottom: 0; width: 2px; background: var(--trait); }
  .rond { flex: none; width: 44px; height: 44px; padding: 0; background: none; border: 0; }
  .rond span { display: flex; align-items: center; justify-content: center; width: 34px; height: 34px; margin: 0 auto; box-sizing: border-box; border-radius: 17px; border: 2px solid var(--gris); color: var(--encre); font-size: 14px; font-weight: 700; }
  .faite .rond span { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .ici .rond span { border-color: var(--rouge); border-width: 3px; }
  .texte { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: center; gap: 2px; min-height: 44px; padding: 0; background: none; border: 0; text-align: left; color: var(--encre); }
  .nom { font-size: 17px; font-weight: 600; overflow-wrap: anywhere; }
  li form { flex: 1; min-width: 0; }
</style>
