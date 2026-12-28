<script lang="ts">
  // Un engagement et où il en est (la barre montre la part, sans montant).
  import { dateLongue } from '../../finances/logique/dates.ts';
  import { avancement, montantVu } from '../logique.ts';
  import { GENRES, type Engagement } from '../modele.ts';
  import { BASE } from '../onglets.ts';
  import { vue } from '../etat.svelte.ts';

  let { e, voir }: { e: Engagement; voir: boolean } = $props();
  const a = $derived(avancement(e, vue.dons, vue.notes));
</script>

<a class="epaisse" href="{BASE}/engagement/{e.id}">
  <span class="rubrique">{GENRES[e.genre]}{e.tenu ? ' · tenu' : e.echeance ? ` · pour le ${dateLongue(e.echeance)} ${e.echeance.slice(0, 4)}` : ''}</span>
  <strong class="titre">{e.titre}</strong>
  {#if a.part !== null}<span class="barre" role="img" aria-label="{Math.round(a.part * 100)} % donné"><i style="width: {a.part * 100}%"></i></span>{/if}
  <span class="discret">{e.cible ? `${montantVu(a.donne, voir)} sur ${montantVu(e.cible, voir)}` : a.donne ? `${montantVu(a.donne, voir)} donnés` : 'Rien de noté encore'}</span>
</a>

<style>
  .titre { display: block; margin: 4px 0 8px; font: 500 21px/1.2 var(--serif); overflow-wrap: anywhere; }
</style>
