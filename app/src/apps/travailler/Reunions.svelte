<script lang="ts">
  import Signe from '../commun/Signe.svelte';
  import VoletReunion from './VoletReunion.svelte';
  import { adresseSure, estWeb } from '../portails/adresses.ts';
  import { listeReunions } from '../portails/depot.ts';
  import { enHeure, quand, reunions, type Reunion } from '../portails/ouvrage.ts';

  let { jour }: { jour: string } = $props();
  let volet = $state<{ reunion: Reunion | null } | null>(null);
  let voirPassees = $state(false);
  const r = $derived(reunions(listeReunions(), jour));
</script>

{#snippet carte(x: Reunion)}
  {@const url = adresseSure(x.lien)}
  <div class="epaisse rangee">
    <button type="button" class="corps" aria-label="Corriger la réunion {x.nom}" onclick={() => (volet = { reunion: x })}>
      <Signe nom="visio" taille={24} />
      <span class="textes"><strong>{x.nom}</strong><small>{quand(x.jour, jour)} · {enHeure(x.heure)}</small></span>
    </button>
    {#if url && x.jour >= jour}<a class="rejoindre" href={url} target={estWeb(url) ? '_blank' : undefined} rel="noopener noreferrer">Rejoindre</a>{/if}
  </div>
{/snippet}

<section aria-label="Réunions">
  <div class="tete"><h2>Réunions</h2><span class="droite"><button type="button" class="action" onclick={() => (volet = { reunion: null })}>Ajouter une réunion</button></span></div>
  {#each r.aujourdhui as x (x.id)}{@render carte(x)}{:else}<p class="vide rien">Aucune réunion aujourd’hui.</p>{/each}
  {#if r.suivantes.length}
    <p class="rubrique">Ensuite</p>
    {#each r.suivantes as x (x.id)}{@render carte(x)}{/each}
  {/if}
  {#if r.passees.length}
    <p class="petit"><button type="button" class="action gris" aria-expanded={voirPassees} onclick={() => (voirPassees = !voirPassees)}>Passées ({r.passees.length})</button></p>
    {#if voirPassees}{#each r.passees as x (x.id)}{@render carte(x)}{/each}{/if}
  {/if}
</section>

{#if volet}<VoletReunion reunion={volet.reunion} {jour} onfermer={() => (volet = null)} />{/if}

<style>
  .rejoindre { flex: none; display: flex; align-items: center; min-height: 44px; padding: 0 10px; font-size: 13px; font-weight: 600; color: var(--encre); text-decoration: none; }
  .rien { margin-bottom: 14px; }
  .rubrique { margin: 0 0 10px; }
</style>
