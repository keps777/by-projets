<script lang="ts">
  // Un engagement : ce qui est donné, la prière, le témoignage.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import LigneDon from '../composants/LigneDon.svelte';
  import { dateLongue } from '../../finances/logique/dates.ts';
  import Voir from '../composants/Voir.svelte';
  import { ecrireEngagement } from '../depot.ts';
  import { vue } from '../etat.svelte.ts';
  import { avancement, donsDe, montantVu } from '../logique.ts';
  import { GENRES } from '../modele.ts';
  import { BASE } from '../onglets.ts';

  let { id }: { id: string } = $props();
  let voir = $state(false);
  const e = $derived(vue.engagements.find((x) => x.id === id));
  const dons = $derived(donsDe(id, vue.dons, vue.notes));
  const a = $derived(e ? avancement(e, vue.dons, vue.notes) : null);

  function tenir() {
    if (!e) return;
    const tenu = e.tenu ? null : vue.jour;
    ecrireEngagement({ ...$state.snapshot(e), tenu });
    if (tenu) dire('Tenu. Rends grâce.');
  }
</script>

<Coque relief titre={e?.titre ?? 'Engagement'} surtitre={e ? GENRES[e.genre] : ''} retour="{BASE}/engagements"
  action={e && !e.tenu ? { label: 'Noter un don pour ça', onclick: () => routeur.aller(`${BASE}/noter/${id}`) } : null}
  secondaire={e ? { label: e.tenu ? 'Rouvrir' : 'C’est tenu', onclick: tenir } : null}>
  {#if !e || !a}
    <p class="discret">Cet engagement n’existe plus.</p>
  {:else}
    <Voir bind:voir />
    <section class="epaisse inverse">
      <p class="rubrique">{a.reste === null ? 'Donné' : a.reste ? 'Il reste' : 'Tout est donné'}</p>
      <p class="total">{montantVu(a.reste === null || !a.reste ? a.donne : a.reste, voir)}</p>
    </section>
    {#if a.part !== null}<div class="barre" role="img" aria-label="{Math.round(a.part * 100)} % donné"><i style="width: {a.part * 100}%"></i></div>{/if}
    {#if e.cible}<p class="discret">{montantVu(a.donne, voir)} sur {montantVu(e.cible, voir)}</p>{/if}
    {#if e.tenu}<p class="discret">Tenu le {dateLongue(e.tenu)} {e.tenu.slice(0, 4)}</p>
    {:else if e.echeance}<p class="discret">Pour le {dateLongue(e.echeance)} {e.echeance.slice(0, 4)}</p>{/if}
    {#if e.priere}<p class="rubrique">Ma prière</p><p class="ecriture">{e.priere}</p>{/if}
    {#if e.temoignage}<p class="rubrique">Témoignage</p><p class="ecriture">{e.temoignage}</p>{/if}
    <a class="lien" href="{BASE}/engagement/{id}/modifier">Modifier ou ajouter un témoignage</a>
    {#if dons.length}
      <h2 class="bloc-titre">Les dons</h2>
      <div class="filets">{#each dons as d (d.id)}<LigneDon don={d} {voir} />{/each}</div>
    {/if}
  {/if}
</Coque>
