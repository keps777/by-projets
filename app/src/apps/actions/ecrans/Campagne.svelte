<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Jours from '../composants/Jours.svelte';
  import LigneAction from '../composants/LigneAction.svelte';
  import VoletAction from '../composants/VoletAction.svelte';
  import VoletCampagne from '../composants/VoletCampagne.svelte';
  import Introuvable from './Introuvable.svelte';
  import { additionner, jourCourt, joursDeCampagne, resume } from '../logique.ts';
  import { actions, campagnes } from '../depot.ts';
  import { onglets } from '../onglets.ts';

  let { id }: { id: string } = $props();
  const c = $derived(campagnes().find((x) => x.id === id) ?? null);
  const r = $derived(c ? resume(c, actions(), aujourdhui()) : null);
  const total = $derived(additionner(r?.actions ?? []));
  let nouvelle = $state(false), corriger = $state(false);
</script>

{#if !c || !r}<Introuvable />
{:else}
  <Coque titre={c.nom} surtitre={r.etat} retour="/actions/projets" onglets={onglets('projets')} action={{ label: 'Nouvelle action', onclick: () => (nouvelle = true) }}>
    <div class="pile">
      <div class="rangee">
        <span class="grandit petit">{c.debut && c.fin ? `${jourCourt(c.debut)} au ${jourCourt(c.fin)} · ` : ''}{r.faites} sur {r.actions.length} faite{r.faites > 1 ? 's' : ''}</span>
        <button type="button" class="lien" onclick={() => (corriger = true)}>Modifier</button>
      </div>
      {#if joursDeCampagne(r)}<div class="carte-bloc"><Jours {r} /></div>{/if}
      {#if r.faites}<p class="petit">{total.conversations} conversation{total.conversations > 1 ? 's' : ''} · {total.decisions} décision{total.decisions > 1 ? 's' : ''} · {total.contacts} contact{total.contacts > 1 ? 's' : ''}</p>{/if}
      {#each r.actions as a (a.id)}
        <LigneAction {a} />
      {:else}
        <p class="discret">Aucune action dans cette campagne.</p>
      {/each}
    </div>
  </Coque>
  <VoletAction ouvert={nouvelle} onfermer={() => (nouvelle = false)} campagneInitiale={id} />
  <VoletCampagne ouvert={corriger} {c} onfermer={() => (corriger = false)} />
{/if}
