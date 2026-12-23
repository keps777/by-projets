<script lang="ts">
  // Le jour touché sur le chemin : renommer, changer de date, marquer, relire, retirer.
  import { routeur } from '../../../routeur.svelte.ts';
  import { jourLong } from '../dates.ts';
  import { deplacerDate, marquerRompu, renommerEtape, retirerDate } from '../depot.ts';
  import { etat } from '../logique.ts';
  import { FORMES, formeDe, type Jeune, type Projet } from '../modele.ts';

  let { projet, jeune, jour, fermer }: { projet: Projet; jeune: Jeune; jour: string; fermer: () => void } = $props();

  const e = $derived(etat(jeune, jour));
  const forme = $derived(formeDe(projet, jeune));
  let refus = $state<string | null>(null);
  let racine = $state<HTMLElement>();
  // La carte est sous le chemin : on l'amène à l'écran.
  $effect(() => { void jeune.id; racine?.scrollIntoView({ block: 'nearest' }); });

  function deplacer(v: string) { refus = v ? deplacerDate(projet.id, jeune.id, v) : null; }
</script>

<section class="carte" aria-label="Étape choisie" bind:this={racine}>
  <span class="titre-carte">{jourLong(jeune.jour)}</span>
  <label class="sous" for="etape">Nom de l’étape</label>
  <input id="etape" class="champ" value={jeune.etape} maxlength="30" onchange={(ev) => renommerEtape(projet.id, jeune.id, ev.currentTarget.value)} />
  {#if e !== 'vecu'}
    <label class="sous" for="date-etape">Changer de jour</label>
    <input id="date-etape" type="date" class="champ" min={jour} value={jeune.jour} onchange={(ev) => deplacer(ev.currentTarget.value)} />
    {#if refus}<p class="refus" role="alert">{refus}</p>{/if}
  {/if}
  <span class="boutons">
    {#if e === 'passe'}<button type="button" class="puce" onclick={() => marquerRompu(projet.id, jeune.id, { jour: jeune.jour, minutes: FORMES[forme].fin })}>Je l’ai vécu</button>
    {:else if e === 'vecu'}
      <button type="button" class="puce" onclick={() => routeur.aller(`/jeuner/relecture/${jeune.id}`)}>Relire cette journée</button>
      <button type="button" class="puce" onclick={() => marquerRompu(projet.id, jeune.id, null)}>Annuler « vécu »</button>
    {/if}
    <button type="button" class="puce" onclick={() => { retirerDate(projet.id, jeune.id); fermer(); }}>Retirer ce jour</button>
  </span>
</section>

<style>
  .carte label { display: block; margin-top: 10px; }
  .carte .champ { margin-top: 4px; }
</style>
