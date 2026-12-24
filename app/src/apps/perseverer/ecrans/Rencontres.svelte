<script lang="ts">
  import { ajouterJours, lundiDe } from '@core/dates.ts';
  import Coque from '../../commun/Coque.svelte';
  import Signe from '../../commun/Signe.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Annee from '../composants/Annee.svelte';
  import Jour from '../composants/Jour.svelte';
  import VoletDate from '../composants/VoletDate.svelte';
  import VoletRencontre from '../composants/VoletRencontre.svelte';
  import { REPONSES, type Donnees, type Rencontre } from '../modele.ts';
  import { aNoter, anneeDe, carteAnnee, noteDe, occurrences, prochaineDate, type Date_ } from '../calendrier.ts';
  import { chaqueSemaine, heureMots, long } from '../dates.ts';
  import { inviter } from '../inviter.ts';
  import { onglets } from '../onglets.ts';

  let { donnees, auj }: { donnees: Donnees; auj: string } = $props();

  let choisie = $state<number | null>(null);
  let forme = $state<{ rencontre: Rencontre | null } | null>(null);
  let date = $state<{ id: string; jour: string } | null>(null);

  const annees = $derived([...new Set([...donnees.notes.map((n) => anneeDe(n.jour)), anneeDe(auj)])].sort());
  const annee = $derived(choisie ?? anneeDe(auj));
  const carte = $derived(carteAnnee(annee, donnees.notes, auj));
  const titre = $derived(carte.vecues ? `${carte.vecues} semaine${carte.vecues > 1 ? 's' : ''} ensemble` : 'Vos semaines ensemble');
  const lundi = $derived(lundiDe(auj));
  const semaine = $derived(occurrences(donnees.rencontres, lundi, ajouterJours(lundi, 6)));
  const plusTard = $derived(donnees.rencontres
    .flatMap((r) => { const jour = semaine.some((o) => o.rencontre.id === r.id) ? null : prochaineDate(r, ajouterJours(lundi, 7)); return jour ? [{ rencontre: r, jour }] : []; })
    .sort((a, b) => a.jour.localeCompare(b.jour)).slice(0, 3));
  const toutes = $derived([...donnees.rencontres].sort((a, b) => a.titre.localeCompare(b.titre, 'fr')));
  const ouverte = $derived(date ? donnees.rencontres.find((r) => r.id === date!.id) ?? null : null);
  const libelleSemaines = $derived(`sur ${carte.ecoulees} écoulée${carte.ecoulees > 1 ? 's' : ''}`);

  const droite = (o: Date_) => noteDe(donnees.notes, o.rencontre.id, o.jour) ? 'Notée' : REPONSES.find(([c]) => c === o.rencontre.reponses[o.jour])?.[1] ?? '';
  const quand = (r: Rencontre) => [r.hebdo ? chaqueSemaine(r.jour) : long(r.jour, auj), heureMots(r.heure), r.lieu].filter(Boolean).join(' · ');

  function inviterProchaine(): void {
    const o = [...semaine, ...plusTard].find((x) => x.jour >= auj);
    if (o) void inviter(o.rencontre, o.jour, auj);
    else dire('Ajoute d’abord une rencontre à venir.');
  }
  function noter(): void {
    const o = aNoter(donnees.rencontres, donnees.notes, auj);
    routeur.aller(o ? `/perseverer/cahier/nouvelle?r=${o.rencontre.id}&j=${o.jour}` : '/perseverer/cahier/nouvelle');
  }
  const action = $derived(!donnees.rencontres.length && !donnees.notes.length
    ? { label: 'Ajouter une rencontre', onclick: () => (forme = { rencontre: null }) }
    : { label: 'Noter la rencontre', onclick: noter });
</script>

{#snippet carteDate(o: Date_)}
  <button type="button" class="epaisse" onclick={() => (date = { id: o.rencontre.id, jour: o.jour })}>
    <span class="ligne-carte">
      <Jour jour={o.jour} ici={o.jour === auj} />
      <span class="corps"><strong>{o.rencontre.titre}</strong><small>{[heureMots(o.rencontre.heure), o.rencontre.lieu].filter(Boolean).join(' · ')}</small></span>
      <span class="droite">{droite(o)}</span>
    </span>
  </button>
{/snippet}

<Coque relief {titre} surtitre="Rencontres" {action} onglets={onglets('rencontres')}>
  <Annee paves={carte.paves} {annee} vecues={carte.vecues} ecoulees={carte.ecoulees} />
  {#if annees.length > 1}
    <div class="choix annees" role="group" aria-label="Année">
      {#each annees as a (a)}<button type="button" class="puce" aria-pressed={annee === a} onclick={() => (choisie = a)}>{a}</button>{/each}
    </div>
  {/if}
  <div class="entete"><h2>Cette semaine</h2><span>{libelleSemaines}</span></div>
  {#each semaine as o (`${o.rencontre.id}-${o.jour}`)}{@render carteDate(o)}{:else}
    <p class="discret">{donnees.rencontres.length ? 'Pas de rencontre cette semaine.' : 'Ajoute la cellule, le culte, un temps de prière à deux…'}</p>
  {/each}
  {#if plusTard.length}
    <div class="entete"><h2>Plus tard</h2></div>
    {#each plusTard as o (`${o.rencontre.id}-${o.jour}`)}{@render carteDate(o)}{/each}
  {/if}
  <div class="clavier haut">
    <button type="button" class="touche" onclick={() => (forme = { rencontre: null })}><Signe nom="plus" />Rencontre</button>
    <a class="touche" href="/perseverer/cahier"><Signe nom="carnet" />Souvenirs</a>
    <button type="button" class="touche" onclick={inviterProchaine}><Signe nom="avion" />Inviter</button>
  </div>
  {#if toutes.length}
    <div class="entete"><h2>Toutes les rencontres</h2></div>
    <ul class="filets liste">
      {#each toutes as r (r.id)}
        <li><button type="button" class="rang" onclick={() => (forme = { rencontre: r })} aria-label={`Modifier ${r.titre}`}>
          <span><strong>{r.titre}</strong><small>{quand(r)}</small></span><span aria-hidden="true">›</span>
        </button></li>
      {/each}
    </ul>
  {/if}
  {#if ouverte && date}
    <VoletDate rencontre={ouverte} jour={date.jour} notes={donnees.notes} {auj} onfermer={() => (date = null)} onmodifier={() => { forme = { rencontre: ouverte }; date = null; }} />
  {/if}
  {#if forme}<VoletRencontre rencontre={forme.rencontre} {auj} onfermer={() => (forme = null)} />{/if}
</Coque>
