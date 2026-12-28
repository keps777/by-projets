<script lang="ts">
  // Tournois, ateliers et vagues de mentorat : à venir, puis passés.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { nomSorte, resume, titreDe, trier } from '../rendezvous.ts';
  import { rendezVous } from '../depot.ts';
  import { BASE, onglets } from '../onglets.ts';

  const auj = $derived(aujourdhui());
  const l = $derived(trier(rendezVous(), auj));
  const mois = (j: string) => new Intl.DateTimeFormat('fr-CA', { month: 'short', timeZone: 'UTC' }).format(Date.parse(`${j}T12:00:00Z`));
</script>

<Coque relief titre="Rendez-vous" onglets={onglets('rendezvous')} action={{ label: 'Nouveau rendez-vous', onclick: () => routeur.aller(`${BASE}/rv/nouveau`) }}>
  {#if !l.avenir.length && !l.passes.length}
    <p class="wl-vide">Aucun rendez-vous. Prévois le tournoi IA de la semaine, un atelier gratuit ou une vague de mentorat de trois mois.</p>
  {/if}
  {#each [['À venir', l.avenir], ['Passés', l.passes]] as const as [nom, liste] (nom)}
    {#if liste.length}
      <h2 class="rubrique wl-etiq">{nom}</h2>
      {#each liste as r (r.id)}
        <a class="epaisse ligne-carte" href="{BASE}/rv/{r.id}">
          <span class="jour" class:ici={r.v.jour === auj}><b>{mois(r.v.jour)}</b><span>{Number(r.v.jour.slice(8))}</span></span>
          <span class="corps">
            <strong>{titreDe(r.v)}</strong>
            <small>{r.v.titre ? `${nomSorte(r.v)} · ` : ''}{resume(r.v, auj)}</small>
          </span>
        </a>
      {/each}
    {/if}
  {/each}
</Coque>
