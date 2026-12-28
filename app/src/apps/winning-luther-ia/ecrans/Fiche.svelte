<script lang="ts">
  // Créer ou corriger un rendez-vous, puis préparer l'invitation.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { toasts } from '../../../ui/toast.svelte.ts';
  import Compteur from '../composants/Compteur.svelte';
  import Invitation from '../composants/Invitation.svelte';
  import Supprimer from '../composants/Supprimer.svelte';
  import { dateCourte } from '../logique.ts';
  import { finVague, invitation, nomSorte, semainesVague } from '../rendezvous.ts';
  import { SORTES, type RendezVous } from '../modele.ts';
  import { garderRendezVous, reglages, supprimerRendezVous, unRendezVous } from '../depot.ts';
  import { BASE, onglets } from '../onglets.ts';

  let { id }: { id: string } = $props();
  const neuf = $derived(id === 'nouveau');
  // svelte-ignore state_referenced_locally
  let v = $state<RendezVous>({ ...((id !== 'nouveau' && unRendezVous(id)) || { sorte: 'tournoi', titre: '', jour: '', heure: null, lieu: '', tenu: false, presents: null, places: reglages().places, inscrits: 0, mentors: 0 }) });
  // svelte-ignore state_referenced_locally
  let existe = $state(id !== 'nouveau' && !!unRendezVous(id));
  const vague = $derived(v.sorte === 'vague');
  const arrive = $derived(!!v.jour && v.jour <= aujourdhui());

  function garder() {
    const cle = garderRendezVous(neuf ? null : id, $state.snapshot(v));
    toasts.dire('Rendez-vous gardé.');
    if (neuf) routeur.aller(`${BASE}/rv/${cle}`, true);
  }
  function supprimer() {
    existe = false;
    supprimerRendezVous(id);
    routeur.retour(`${BASE}/rendez-vous`);
  }
</script>

<Coque relief titre={neuf ? 'Prévoir' : v.titre.trim() || nomSorte(v)} surtitre={neuf ? 'Nouveau rendez-vous' : nomSorte(v)} retour="{BASE}/rendez-vous" onglets={onglets('rendezvous')}
  action={{ label: 'Garder', desactive: !v.jour, onclick: garder }}>
  <div class="wl-puces" role="group" aria-label="Sorte de rendez-vous">
    {#each SORTES as s (s.cle)}<button type="button" class="puce" aria-pressed={v.sorte === s.cle} onclick={() => (v.sorte = s.cle)}>{s.nom}</button>{/each}
  </div>
  <label class="wl-champ">Titre (facultatif)<input class="champ" bind:value={v.titre} maxlength="60" autocomplete="off" /></label>
  {#if vague}
    <label class="wl-champ">Premier jour<input class="champ" type="date" bind:value={v.jour} /></label>
    {#if v.jour}<p class="wl-note">Trois mois, {semainesVague(v.jour)} rencontres, une par semaine, jusqu’au {dateCourte(finVague(v.jour))}.</p>{/if}
  {:else}
    <div class="wl-deux">
      <label class="wl-champ">Jour<input class="champ" type="date" bind:value={v.jour} /></label>
      <label class="wl-champ">Heure<input class="champ" type="time" value={v.heure ?? ''} oninput={(e) => (v.heure = e.currentTarget.value || null)} /></label>
    </div>
  {/if}
  <label class="wl-champ">Lieu ou lien (facultatif)<input class="champ" bind:value={v.lieu} maxlength="120" autocomplete="off" autocapitalize="off" /></label>

  {#if vague}
    <h2 class="rubrique wl-etiq">Inscrits sur {v.places} places</h2>
    <Compteur nom="Inscrits" valeur={v.inscrits} onchange={(n) => (v.inscrits = n)} />
    <h2 class="rubrique wl-etiq">Mentors de confiance</h2>
    <Compteur nom="Mentors" valeur={v.mentors} onchange={(n) => (v.mentors = n)} />
    {#if v.mentors > 0 && v.inscrits > 0}<p class="wl-note">Environ {Math.ceil(v.inscrits / v.mentors)} étudiants par mentor.</p>{/if}
    <h2 class="rubrique wl-etiq">Places</h2>
    <Compteur nom="Places" valeur={v.places} pas={10} onchange={(n) => (v.places = n)} />
  {:else if arrive}
    <h2 class="rubrique wl-etiq">Après</h2>
    <div class="wl-puces"><button type="button" class="puce" aria-pressed={v.tenu} onclick={() => (v.tenu = !v.tenu)}>Il a eu lieu</button></div>
    {#if v.tenu}
      <h2 class="rubrique wl-etiq">Présents</h2>
      <Compteur nom="Présents" valeur={v.presents ?? 0} onchange={(n) => (v.presents = n)} />
    {/if}
    <p class="wl-note">Touche « Garder ». {v.sorte === 'tournoi' ? 'Un tournoi qui a eu lieu coche sa semaine.' : ''}</p>
  {/if}

  {#if existe && v.jour && !v.tenu}
    <h2 class="rubrique wl-etiq">Inviter</h2>
    {#key invitation(v)}<Invitation depart={invitation(v)} />{/key}
    <p class="wl-note">Rien n’est envoyé tout seul : c’est toi qui choisis à qui.</p>
  {/if}
  {#if existe}
    <div class="wl-fin"><Supprimer texte="Supprimer ce rendez-vous" confirmer="Toucher encore pour supprimer" onconfirme={supprimer} /></div>
  {/if}
</Coque>
