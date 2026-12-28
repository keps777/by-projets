<script lang="ts">
  // Le chemin d'une personne : prochain pas, prière, étape.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { toasts } from '../../../ui/toast.svelte.ts';
  import ChoixPas from '../composants/ChoixPas.svelte';
  import Etapes from '../composants/Etapes.svelte';
  import Supprimer from '../composants/Supprimer.svelte';
  import { dernierePriere, nomDuJour, nomEtape } from '../logique.ts';
  import { points } from '../rapport.ts';
  import { basculerPriere, changerEtape, changerPrenom, garderSuite, personne, retirerDuRapport, supprimerPersonne } from '../depot.ts';
  import { BASE, onglets } from '../onglets.ts';

  let { id }: { id: string } = $props();
  const p = $derived(personne(id));
  const auj = $derived(aujourdhui());
  const prie = $derived(p?.prie === auj);
  const comptes = $derived(p ? points(p.rapport) : []);
  let modifie = $state(false), texte = $state(''), jour = $state('');

  function ouvrir() { texte = p?.suite?.texte ?? ''; jour = p?.suite?.jour ?? ''; modifie = true; }
  function garder() { garderSuite(id, { texte: texte || (jour ? 'Revoir' : ''), jour: jour || null }); modifie = false; }
  function fait() {
    garderSuite(id, null);
    texte = ''; jour = ''; modifie = true;
    toasts.dire('Pas tenu. Quel est le prochain ?');
  }
</script>

{#if p}
  <Coque relief titre={p.prenom} surtitre={nomEtape(p.etape)} retour="{BASE}/personnes" onglets={onglets('personnes')}
    action={prie ? null : { label: `J’ai prié pour ${p.prenom}`, onclick: () => basculerPriere(id) }}
    secondaire={prie ? { label: 'Prié aujourd’hui ✓', onclick: () => basculerPriere(id) } : null}>
    <h2 class="rubrique wl-etiq">Prochain pas</h2>
    {#if modifie || !p.suite}
      <ChoixPas etape={p.etape} bind:texte bind:jour />
      <p><button type="button" class="puce" disabled={!texte.trim() && !jour} onclick={garder}>Garder ce pas</button></p>
    {:else}
      <div class="epaisse">
        <strong class="pas">{p.suite.texte}</strong>
        {#if p.suite.jour}<span class="discret" class:retard={p.suite.jour < auj}>{nomDuJour(p.suite.jour, auj)}</span>{/if}
        <span class="deux">
          <button type="button" class="puce" onclick={fait}>C’est fait</button>
          <button type="button" class="puce" onclick={ouvrir}>Changer</button>
        </span>
      </div>
    {/if}
    <p class="wl-note">{dernierePriere(p, auj)}</p>

    <h2 class="rubrique wl-etiq">Son chemin</h2>
    <Etapes etape={p.etape} onchoisir={(e) => changerEtape(id, e)} />
    {#if comptes.length}
      <p class="wl-note">Compté au rapport : {comptes.join(' et ')}.
        <button type="button" class="lien gris" onclick={() => retirerDuRapport(id)}>Retirer du rapport</button></p>
    {/if}

    <label class="wl-champ">Prénom seulement<input class="champ" value={p.prenom} maxlength="30" autocomplete="off" onchange={(e) => changerPrenom(id, e.currentTarget.value)} /></label>
    <p class="wl-note">Garde seulement prénom, étape et prochain pas : aucun détail sensible.</p>
    <div class="wl-fin">
      <Supprimer texte="Retirer cette personne" confirmer="Toucher encore pour retirer {p.prenom}" onconfirme={() => { routeur.retour(`${BASE}/personnes`); supprimerPersonne(id); }} />
      {#if comptes.length}<p class="wl-note">Ce qui est au rapport y reste.</p>{/if}
    </div>
  </Coque>
{:else}
  <Coque titre="Personne introuvable" retour="{BASE}/personnes" onglets={onglets('personnes')}><p class="wl-vide">Cette personne n’est plus dans ta liste.</p></Coque>
{/if}

<style>
  .pas { display: block; font-size: 18px; font-weight: 600; overflow-wrap: anywhere; }
  .retard { color: var(--rouge); }
  .deux { display: flex; gap: 8px; margin-top: 12px; }
  .deux .puce { flex: 1; min-height: 44px; border-radius: 22px; }
  p > .puce { width: 100%; min-height: 48px; border-radius: 24px; font-weight: 600; }
  .puce:disabled { opacity: 0.35; }
</style>
