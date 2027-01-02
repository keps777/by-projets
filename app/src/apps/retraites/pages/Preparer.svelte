<script lang="ts">
  // Préparer (ou corriger) une retraite en trois pas : choisir, dire pourquoi, composer (spec §39.2).
  import { nouvelId } from '@core/ids.ts';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Liste from '../composants/Liste.svelte';
  import Programme from '../composants/Programme.svelte';
  import { creer, modifier, retraite } from '../depot.ts';
  import { duree, dureeTexte, etatDe, heureTexte, jourLong } from '../logique.ts';
  import type { Bloc, Element } from '../modele.ts';
  import { blocsDuModele, blocsPourDuree, CLES_MODELES, MODELES, prochainSamedi, type CleModele } from '../modeles.ts';

  /** Vide : une nouvelle retraite. */
  let { id }: { id: string } = $props();

  // Les réponses sont gardées d'un pas à l'autre : elles ne sont lues qu'à l'arrivée sur la page.
  const depart = (() => {
    const r = id ? retraite(id) : null;
    const voulu = routeur.params.get('modele') as CleModele | null;
    const cle: CleModele = voulu && voulu in MODELES ? voulu : '3h';
    return {
      r, cle,
      jour: r?.jour ?? routeur.params.get('jour') ?? prochainSamedi(aujourdhui()),
      heure: r?.heure ?? MODELES[cle].heure
    };
  })();
  let modele = $state<CleModele>(depart.cle);
  let jour = $state(depart.jour);
  let heure = $state(depart.heure);
  let intention = $state(depart.r?.intention ?? '');
  let lieu = $state(depart.r?.lieu ?? '');
  let sujets = $state.raw<Element[]>(depart.r?.sujets ?? []);
  let blocs = $state.raw<Bloc[]>(depart.r?.blocs ?? blocsDuModele(depart.cle, nouvelId));

  let autre = $state(false);
  const etape = $derived(Math.min(3, Math.max(1, Number(routeur.params.get('etape')) || 1)));
  const hhmm = $derived(`${String(Math.floor(heure / 60)).padStart(2, '0')}:${String(heure % 60).padStart(2, '0')}`);
  const pret = $derived(!!jour && (etape < 3 ? !autre || blocs.length > 0 : blocs.length > 0));

  // La durée à la main : des heures et des minutes, le programme suit.
  let h = $state<number | null>(1);
  let m = $state<number | null>(0);
  const demandee = $derived(Math.min(72 * 60, Math.max(0, Math.round((h ?? 0) * 60 + (m ?? 0)))));
  function saisir() { blocs = blocsPourDuree(demandee, nouvelId); }
  function aLaMain() { autre = true; saisir(); }

  function choisir(cle: CleModele) {
    autre = false;
    modele = cle;
    heure = MODELES[cle].heure;
    blocs = blocsDuModele(cle, nouvelId);
  }
  function regler(v: string) {
    const [h, m] = v.split(':').map(Number);
    if (Number.isFinite(h) && Number.isFinite(m)) heure = h * 60 + m;
  }

  function continuer() {
    const champs = { jour, heure, lieu: lieu.trim(), intention: intention.trim(), sujets, blocs };
    if (id) {
      // Correction : chaque pas s'enregistre seul. La date et le programme ne bougent plus une fois la retraite commencée.
      const r = retraite(id);
      if (r) modifier(id, etape === 2 ? { lieu: champs.lieu, intention: champs.intention, sujets } : etatDe(r) !== 'prevue' ? {} : etape === 1 ? { jour, heure } : { blocs });
      routeur.retour(`/retraites/fiche/${id}`);
      return;
    }
    if (etape < 3) { routeur.aller(`/retraites/preparer?etape=${etape + 1}`); return; }
    const pas = etape - 1;
    const cible = `/retraites/fiche/${creer(champs)}`;
    // Referme les pas dans l'historique : « retour » depuis la retraite ne doit pas y revenir.
    addEventListener('popstate', () => routeur.aller(cible, true), { once: true });
    history.go(-pas);
  }

  const TITRES = ['Choisir', 'Dire pourquoi', 'Composer'];
  const action = $derived({ label: id ? 'Enregistrer' : etape < 3 ? 'Continuer' : 'Garder cette retraite', onclick: continuer, desactive: !pret });
</script>

<Coque titre={TITRES[etape - 1]} surtitre={id ? 'Corriger ma retraite' : `Étape ${etape} sur 3`} retour={id ? `/retraites/fiche/${id}` : '/retraites'} {action}>
  {#if etape === 1}
    {#if !id}
      <div class="r-choix quatre" role="group" aria-label="Durée">
        {#each CLES_MODELES as c (c)}<button type="button" aria-pressed={!autre && modele === c} onclick={() => choisir(c)}>{MODELES[c].nom}</button>{/each}
        <button type="button" aria-pressed={autre} onclick={aLaMain}>Autre durée</button>
      </div>
      {#if autre}
        <div class="duree-main">
          <label class="r-champ">Heures<input class="champ" type="number" inputmode="numeric" min="0" max="72" bind:value={h} oninput={saisir} /></label>
          <label class="r-champ">Minutes<input class="champ" type="number" inputmode="numeric" min="0" max="59" step="5" bind:value={m} oninput={saisir} /></label>
        </div>
      {/if}
    {/if}
    <label class="r-champ">Jour<input type="date" class="champ" min={id ? undefined : aujourdhui()} bind:value={jour} /></label>
    <label class="r-champ">Heure de début<input type="time" class="champ" value={hhmm} onchange={(e) => regler(e.currentTarget.value)} /></label>
    {#if jour}<p class="discret recap">{jourLong(jour)}, {heureTexte(heure)} – {heureTexte(heure + duree(blocs))} · {dureeTexte(duree(blocs))}</p>{/if}
  {:else if etape === 2}
    <label class="r-champ premier">Mon intention<textarea class="champ" rows="2" placeholder="Pourquoi je me retire" bind:value={intention}></textarea></label>
    <label class="r-champ">Lieu<input class="champ" placeholder="Où" bind:value={lieu} /></label>
    <h2 class="rubrique r-etiq">Mes sujets de prière</h2>
    <Liste items={sujets} onchange={(l) => (sujets = l)} nom="Sujet" ajout="Nouveau sujet" />
  {:else}
    <p class="discret">{heureTexte(heure)} – {heureTexte(heure + duree(blocs))} · {dureeTexte(duree(blocs))}</p>
    <Programme {heure} {blocs} onchange={(b) => (blocs = b)} />
    {#if !blocs.length}<p class="discret">Ajoute au moins un bloc.</p>{/if}
  {/if}
</Coque>

<style>
  .premier { margin-top: 0; }
  .recap { margin-top: 20px; }
  .quatre { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
  .duree-main { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .duree-main input { width: 100%; box-sizing: border-box; font-size: 22px; }
</style>
