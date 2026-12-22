<script lang="ts">
  // Cahier : le mois des rencontres et les notes privées (spec §32).
  import Coque from '../../commun/Coque.svelte';
  import { moisSuivant, premierDuMois, ajouterJours } from '@core/dates.ts';
  import VoletNote from '../composants/VoletNote.svelte';
  import VoletRencontre from '../composants/VoletRencontre.svelte';
  import type { Donnees, Note, Rencontre } from '../modele.ts';
  import { semaines } from '../graphes.ts';
  import { MOIS, long, majuscule } from '../dates.ts';
  import { onglets } from '../onglets.ts';

  let { donnees, auj }: { donnees: Donnees; auj: string } = $props();

  let choisi = $state<string | null>(null);
  const mois = $derived(choisi ?? auj.slice(0, 7));
  const titre = $derived(`${majuscule(MOIS[Number(mois.slice(5)) - 1])}${mois.slice(0, 4) === auj.slice(0, 4) ? '' : ` ${mois.slice(0, 4)}`}`);
  const cases = $derived(semaines(mois));
  const de = (id: string) => donnees.disciples.find((d) => d.id === id);
  const rvDu = (j: string) => donnees.rencontres.filter((r) => r.jour === j && de(r.disciple));
  const notes = $derived(donnees.notes.filter((n) => n.jour.startsWith(mois) && de(n.disciple)).sort((a, b) => b.jour.localeCompare(a.jour)));
  const COURTS = ['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.', 'Dim.'];
  const jourCourt = (j: string) => `${COURTS[(new Date(`${j}T12:00:00Z`).getUTCDay() + 6) % 7]} ${Number(j.slice(8))}`;

  let note = $state<{ note: Note | null } | null>(null);
  let volet = $state<Rencontre | null>(null);
  const precedent = () => (choisi = ajouterJours(premierDuMois(mois), -1).slice(0, 7));
  const suivant = () => (choisi = moisSuivant(mois));
</script>

<Coque {titre} surtitre="Privé · toi seul" action={donnees.disciples.length ? { label: 'Écrire une note', onclick: () => (note = { note: null }) } : null} onglets={onglets('cahier')}>
  <div class="fd">
    <div class="mois">
      <button type="button" class="puce" onclick={precedent} aria-label="Mois précédent">‹</button>
      <button type="button" class="puce" onclick={suivant} aria-label="Mois suivant">›</button>
    </div>
    <div class="grille" role="group" aria-label={`Rencontres : ${titre}`}>
      {#each ['L', 'M', 'M', 'J', 'V', 'S', 'D'] as l, i (i)}<span class="tete">{l}</span>{/each}
      {#each cases.flat() as j, i (i)}
        {#if j && rvDu(j).length}
          {@const r = rvDu(j)[0]}
          <button type="button" class="jour rv" class:faite={r.faite} class:auj={j === auj} onclick={() => (volet = r)} aria-label={`${long(j)} : ${rvDu(j).map((x) => de(x.disciple)!.prenom).join(', ')}`}>{de(r.disciple)!.prenom.charAt(0).toUpperCase()}</button>
        {:else}
          <span class="jour" class:auj={j === auj}>{j ? Number(j.slice(8)) : ''}</span>
        {/if}
      {/each}
    </div>

    {#if !donnees.disciples.length}
      <p class="discret">Ton cahier s’ouvre avec ton premier disciple.</p>
    {:else if !notes.length}
      <p class="discret">Aucune note ce mois.</p>
    {/if}
    <ul>
      {#each notes as n (n.id)}
        <li>
          <button type="button" class="carte" onclick={() => (note = { note: n })}>
            <span class="tete-note"><span class="nom">{de(n.disciple)!.prenom}</span><span class="sous">{jourCourt(n.jour)}</span></span>
            <span class="texte">{n.texte}</span>
          </button>
        </li>
      {/each}
    </ul>
  </div>
  <VoletNote ouvert={note !== null} note={note?.note} disciples={donnees.disciples} {auj} onfermer={() => (note = null)} />
  <VoletRencontre ouvert={volet !== null} rencontre={volet} {donnees} {auj} onfermer={() => (volet = null)} />
</Coque>

<style>
  .mois { display: flex; justify-content: flex-end; gap: 8px; margin-top: -12px; }
  .mois .puce { width: 44px; min-height: 44px; border-radius: 22px; font-size: 20px; }
  .grille { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); row-gap: 10px; justify-items: center; margin-bottom: 8px; }
  .tete { font-size: 12px; font-weight: 600; color: var(--gris); }
  .jour { width: 44px; height: 44px; max-width: 100%; border-radius: 22px; display: flex; align-items: center; justify-content: center; font-size: 14px; color: var(--gris); border: 2px solid transparent; box-sizing: border-box; padding: 0; background: none; }
  .jour.rv { font-family: var(--serif); font-size: 21px; font-weight: 500; color: var(--encre); border-color: var(--moyen); }
  .jour.rv.faite { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .jour.auj { border-color: var(--rouge); color: var(--encre); }
  .jour.rv.faite.auj { color: var(--papier); }
  .tete-note { display: flex; justify-content: space-between; gap: 12px; }
  .texte { display: block; margin-top: 4px; font-family: var(--serif); font-size: 18px; line-height: 1.35; white-space: pre-wrap; overflow-wrap: anywhere; }
</style>
