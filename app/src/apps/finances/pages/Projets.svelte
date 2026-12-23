<script lang="ts">
  // Les objectifs : la maison en briques, une barre pour chacun.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import Maison from '../composants/Maison.svelte';
  import Verser from '../composants/Verser.svelte';
  import { vue } from '../etat.svelte.ts';
  import { chiffres, dollars } from '../logique/argent.ts';
  import { moisAnnee } from '../logique/dates.ts';
  import { brique, pourcent } from '../logique/objectifs.ts';
  import { onglets } from '../onglets.ts';
  import { phraseObjectif } from '../objectif-texte.ts';

  const l = $derived(vue.objectifs);
  const requis = $derived(l.reduce((s, o) => s + (o.proj?.requis ?? 0), 0));
  const prevu = $derived(l.reduce((s, o) => s + o.aVerser, 0));
  const principal = $derived(l.find((o) => o.genre === 'maison') ?? [...l].sort((a, b) => b.cible - a.cible)[0]);
  let ajout = $state(false);
  let choisi = $state<string | null>(null);
  const cible = $derived(l.find((o) => o.id === choisi) ?? principal);
  function ajouter() {
    if (l.length === 1) choisi = l[0].id;
    ajout = true;
    document.querySelector('.defile')?.scrollTo({ top: 0 });
  }
  const modeles = [['maison', 'Maison'], ['mariage', 'Mariage'], ['urgence', 'Fonds d’urgence'], ['autre', 'Autre objectif']];
</script>

<Coque titre={principal ? principal.nom : 'Que prépares-tu ?'} surtitre={principal ? moisAnnee(principal.echeance) : 'Projets'} onglets={onglets('projets')}
  action={l.length ? { label: 'Ajouter à un objectif', onclick: ajouter } : null}>
  {#if !principal}
    <p class="vide">Un objectif a un montant et une date. L’application partage le reste entre tes paies.</p>
  {:else}
    {#if ajout && cible}
      {#if l.length > 1}
        <div class="choix" role="group" aria-label="Objectif">
          {#each l as o (o.id)}<button type="button" class="puce" aria-pressed={cible.id === o.id} onclick={() => (choisi = o.id)}>{o.nom}</button>{/each}
        </div>
      {/if}
      {#key cible.id}<Verser objectif={cible} onfait={() => (ajout = false)} />{/key}
    {/if}
    {#if vue.tout.reglages}
      <div class="deux">
        <div class="carte"><span class="petit">Requis par paie</span><span class="somme">{dollars(requis)}</span></div>
        <div class="carte"><span class="petit">Prévu par paie</span><span class="somme">{dollars(prevu)}</span></div>
      </div>
    {/if}
    <p class="vide">1 brique = {dollars(brique(principal.cible))}</p>
    <Maison mis={principal.mis} cible={principal.cible} />
    {#each l as o (o.id)}
      <a class="carte" href="/finances/objectif/{o.id}">
        <span class="haut"><span class="nom">{o.nom} ›</span><span class="chiffre"><b>{chiffres(o.mis)}</b> / {dollars(o.cible)}</span></span>
        <span class="jauge" aria-hidden="true"><i style:width="{pourcent(o.mis, o.cible)}%"></i></span>
        {#if o.proj}
          <span class="petit etat" class:retard={o.proj.etat === 'retard' || o.proj.etat === 'echu'}>{phraseObjectif(o.proj)}</span>
          {#if o.proj.etat !== 'atteint' && o.proj.etat !== 'echu'}<span class="petit">Requis {dollars(o.proj.requis)} · prévu {dollars(o.proj.prevu)} par paie</span>{/if}
        {/if}
      </a>
    {/each}
  {/if}
  <div class="choix nouveaux">
    {#each modeles as [genre, nom] (genre)}
      {#if genre === 'autre' || !l.some((o) => o.genre === genre)}
        <button type="button" class="puce" onclick={() => routeur.aller(`/finances/objectif/nouveau/${genre}`)}>+ {nom}</button>
      {/if}
    {/each}
  </div>
  <a class="carte ligne" href="/finances/donner"><span class="grand"><b>Donner</b><span class="petit">Dîme et offrandes</span></span><span aria-hidden="true">›</span></a>
</Coque>

<style>
  .haut { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
  .nom { font-family: var(--serif); font-size: 21px; overflow-wrap: anywhere; min-width: 0; }
  .chiffre { font-size: 14px; color: var(--gris); white-space: nowrap; }
  .chiffre b { color: var(--encre); }
  .nouveaux { margin-top: 8px; }
  .etat { margin-top: 8px; color: var(--encre); font-weight: 600; }
  .retard { color: var(--rouge); }
</style>
