<script lang="ts">
  // Choisir ou corriger un geste « les uns les autres » (spec §35).
  import { untrack } from 'svelte';
  import { lundiDe } from '@core/dates.ts';
  import Volet from '../../../ui/Volet.svelte';
  import Signe from '../../commun/Signe.svelte';
  import Oter from './Oter.svelte';
  import { GESTES, TYPES, type Frere, type Geste, type TypeGeste } from '../modele.ts';
  import { court } from '../dates.ts';
  import { garderGeste, nouveau, oter } from '../depot.ts';

  let { geste = null, type: typeChoisi = 'porter', freres, auj, onfermer, ongarde }: {
    geste?: Geste | null; type?: TypeGeste; freres: Frere[]; auj: string; onfermer: () => void; ongarde: (g: Geste) => void;
  } = $props();

  const depart = untrack(() => geste);
  let type = $state<TypeGeste>(depart?.type ?? untrack(() => typeChoisi));
  let frere = $state(depart?.frere ?? untrack(() => (freres.length === 1 ? freres[0].id : '')));
  let quoi = $state(depart?.quoi ?? ''), detail = $state(depart?.detail ?? ''), fait = $state(depart?.fait ?? null);
  let semaine = $state(depart?.semaine ?? lundiDe(untrack(() => auj)));
  const liste = $derived([...freres].sort((a, b) => a.prenom.localeCompare(b.prenom, 'fr')));
  const info = $derived(GESTES[type]);
  const complet = $derived(!!frere && !!quoi.trim());

  function garder(e: SubmitEvent): void {
    e.preventDefault();
    if (!complet) return;
    const g: Geste = { id: depart?.id ?? nouveau(), type, frere, semaine, quoi: quoi.trim(), detail: detail.trim(), fait };
    garderGeste(g);
    ongarde(g);
    onfermer();
  }
</script>

<Volet ouvert {onfermer} label={depart ? 'Modifier le geste' : 'Choisir un geste'}>
  <form class="forme" onsubmit={garder}>
    <h2>{info.titre}</h2>
    <div class="clavier" role="group" aria-label="Le geste">
      {#each TYPES as t (t)}<button type="button" class="touche" aria-pressed={type === t} onclick={() => (type = t)}><Signe nom={GESTES[t].signe} />{GESTES[t].nom}</button>{/each}
    </div>
    <label>Pour qui
      <select class="champ" bind:value={frere}>
        <option value="" disabled>Choisir…</option>
        {#each liste as f (f.id)}<option value={f.id}>{f.prenom}</option>{/each}
      </select>
    </label>
    <label>{info.question}<input class="champ" bind:value={quoi} maxlength="60" autocomplete="off" placeholder={info.exemple} /></label>
    <label>Comment (facultatif)<input class="champ" bind:value={detail} maxlength="140" autocomplete="off" /></label>
    {#if depart}
      <label class="coche"><input type="checkbox" checked={!!fait} onchange={(e) => (fait = e.currentTarget.checked ? (depart.fait ?? auj) : null)} />C’est fait</label>
      {#if semaine !== lundiDe(auj)}
        <p class="aide">Semaine du {court(semaine, auj)}.</p>
        {#if !fait}<button type="button" class="lien" onclick={() => (semaine = lundiDe(auj))}>Reporter à cette semaine</button>{/if}
      {/if}
    {/if}
    <button type="submit" class="epaisse inverse valider" disabled={!complet}>{depart ? 'Enregistrer' : 'Choisir ce geste'}</button>
    {#if depart}<Oter label="Supprimer ce geste" onoter={() => { oter('gestes', depart.id); onfermer(); }} />{/if}
  </form>
</Volet>
