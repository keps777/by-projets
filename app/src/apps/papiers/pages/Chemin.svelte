<script lang="ts">
  // Le chemin de renouvellement : des étapes en file, le bouton noir coche la suivante.
  import Coque from '../../commun/Coque.svelte';
  import Etapes from './Etapes.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { jourCourt, jourLong } from '../dates.ts';
  import { corrigerEtape, papier, renouveler } from '../depot.ts';
  import { dateALancer, etatDe } from '../logique.ts';
  import { onglets } from '../onglets.ts';

  let { id }: { id: string } = $props();
  const auj = $derived(aujourdhui());
  const p = $derived(papier(id));
  const suivante = $derived(p?.etapes.find((e) => !e.faitLe));
  const surtitre = $derived.by(() => {
    if (!p) return '';
    const n = p.etapes.length;
    const compte = n ? `${n} ${n > 1 ? 'étapes' : 'étape'}` : 'Renouvellement';
    if (!p.echeance) return compte;
    return `${compte} · ${etatDe(p, auj) === 'avenir' ? `à lancer le ${jourCourt(dateALancer(p)!)}` : `échéance le ${jourCourt(p.echeance)}`}`;
  });

  let recu = $state(false);
  let nouvelle = $state('');
  let sans = $state(false);
  let erreur = $state('');
  let fait = $state('');

  function noter(ev?: SubmitEvent): void {
    ev?.preventDefault();
    if (!sans && !nouvelle) { erreur = 'Indique la nouvelle échéance.'; return; }
    renouveler(id, auj, sans ? null : nouvelle);
    recu = false;
    fait = sans ? 'Nouveau document noté.' : `Nouvelle échéance : ${jourLong(nouvelle)}.`;
  }

  const action = $derived.by(() => {
    if (!p) return null;
    if (recu) return { label: 'Noter le nouveau document', onclick: () => noter() };
    if (suivante) { const e = suivante; return { label: `C’est fait : ${e.nom}`, onclick: () => corrigerEtape(id, e.id, { faitLe: auj }) }; }
    return p.etapes.length ? { label: 'J’ai reçu le nouveau', onclick: () => (recu = true) } : null;
  });
</script>

<Coque titre={p?.nom ?? 'Papier introuvable'} {surtitre} retour={p ? `/papiers/papier/${id}` : '/papiers'} {action} onglets={onglets('tous')}>
  {#if !p}
    <p class="discret">Ce papier n’existe plus.</p>
  {:else}
    {#if fait}<p role="status" class="ecriture">{fait}</p>{/if}
    {#if recu}
      <form class="champs" onsubmit={noter}>
        <label class="coche"><input type="checkbox" bind:checked={sans} />Le nouveau est sans échéance</label>
        {#if !sans}<label>Nouvelle échéance<input class="champ" type="date" bind:value={nouvelle} /></label>{/if}
        {#if erreur}<p class="erreur" role="alert">{erreur}</p>{/if}
        <p class="discret">L’ancienne échéance passe dans l’historique et les étapes repartent de zéro.</p>
        <button type="button" class="lien gris" onclick={() => (recu = false)}>Annuler</button>
        <button type="submit" hidden>Noter</button>
      </form>
    {:else}
      <Etapes papier={p} />
      {#if !p.etapes.length || suivante}<div><button type="button" class="lien" onclick={() => { recu = true; fait = ''; }}>J’ai déjà reçu le nouveau</button></div>{/if}
    {/if}
  {/if}
</Coque>
