<script lang="ts">
  // Les 66 livres (spec §38) : les étagères, le livre choisi et ses chapitres, les corrections du compteur.
  import { LIVRES } from '@core/bible.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Coque from '../../commun/Coque.svelte';
  import Volet from '../../../ui/Volet.svelte';
  import Etagere from '../composants/Etagere.svelte';
  import Tuiles from '../composants/Tuiles.svelte';
  import ChoisirLivre from '../composants/ChoisirLivre.svelte';
  import Annulable from '../composants/Annulable.svelte';
  import { onglets } from '../onglets.ts';
  import { adresse, lireReglages, placeRetenue } from '../reglages.ts';
  import { CHAPITRES_AT, CHAPITRES_NT, LIVRES_AT, TOTAL_CHAPITRES, chapitresDe, chapitresDuLivre, compter, recentes } from '../noyau/compteur.ts';
  import { effacer, lectures, noterAvant, noterLu, retirer, retirerDe } from '../journal.ts';
  import { surveiller } from '../surlignages.ts';

  const journal = $derived((surveiller(), lectures()));
  const bilan = $derived(compter(journal, aujourdhui()));
  const place = $derived((surveiller(), placeRetenue()));
  const demande = $derived(Number(routeur.params.get('l') ?? 0));
  const l = $derived(demande >= 1 && demande <= 66 ? demande - 1 : place.l);
  const livre = $derived(LIVRES[l]);
  const etat = $derived(bilan.livres[l]);
  const restants = $derived(chapitresDuLivre(l).filter(([, c]) => !bilan.fois.get(`${l}.${c}`)));
  const ouvrir = $derived(l === place.l ? place.c : restants[0]?.[1] ?? 1);
  const entiers = $derived(bilan.livres.filter((x, i) => x.lus === LIVRES[i].chapitres).length);
  const choisir = (i: number) => routeur.definir('l', String(i + 1));

  let coches = $state<number[] | null>(null);
  let chapitre = $state<number | null>(null);
  let volet = $state<'livre' | 'deja' | 'choisir' | null>(null);
  let confirme = $state('');
  let annulation = $state<{ message: string; defaire: () => void } | null>(null);
  $effect(() => { void l; coches = null; chapitre = null; });
  $effect(() => { void volet; void chapitre; confirme = ''; });

  const s = (n: number) => (n > 1 ? 's' : '');
  function avant(ch: [number, number][]) {
    const id = noterAvant(ch);
    if (id) annulation = { message: `${ch.length} chapitre${s(ch.length)} noté${s(ch.length)} comme lu${s(ch.length)}`, defaire: () => effacer(id) };
    volet = null; chapitre = null; coches = null;
  }
  function toucher(c: number) {
    if (coches) coches = coches.includes(c) ? coches.filter((x) => x !== c) : [...coches, c];
    else chapitre = c;
  }
  function luAujourdhui(c: number) {
    const id = noterLu(l, c, lireReglages().version === 'darby' ? 'darby' : 'lsg');
    annulation = { message: `${livre.nom} ${c} noté comme lu`, defaire: () => effacer(id) };
    chapitre = null;
  }
  function retirerUne(ch: [number, number][]) {
    const n = retirer(ch);
    annulation = null;
    if (ch.length > 1) volet = null;
    return n;
  }
  const historique = $derived(chapitre === null ? [] : recentes(journal).filter((e) => e.ch.some(([a, b]) => a === l && b === chapitre)));
  const fois = $derived(chapitre === null ? 0 : bilan.fois.get(`${l}.${chapitre}`) ?? 0);
  const dire = (j: string | null) => (j ? new Intl.DateTimeFormat('fr-CA', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${j}T12:00:00`)) : 'Déjà lu avant');
  const LOTS = [
    { nom: 'L’Ancien Testament', ch: chapitresDe(0, LIVRES_AT), total: CHAPITRES_AT },
    { nom: 'Le Nouveau Testament', ch: chapitresDe(LIVRES_AT, 66), total: CHAPITRES_NT },
    { nom: 'La Bible entière', ch: chapitresDe(0, 66), total: TOTAL_CHAPITRES }
  ];
  const action = $derived(coches
    ? { label: coches.length ? `Noter ${coches.length} chapitre${s(coches.length)} comme déjà lu${s(coches.length)}` : 'Touche les chapitres lus', desactive: !coches.length, onclick: () => avant(coches!.map((c) => [l, c])) }
    : { label: `Ouvrir ${livre.nom} ${ouvrir}`, onclick: () => routeur.aller(adresse(l, ouvrir)) });
</script>

<Coque titre="Où en es-tu ?" surtitre={`Les 66 livres · ${entiers} lu${s(entiers)} en entier`} relief {action} onglets={onglets('livres')}>
  <Etagere livres={bilan.livres} ici={place.l} choisi={l} onchoisir={choisir} />

  <div class="titre-bloc">
    <h2><button type="button" class="nom" aria-label={`Changer de livre : ${livre.nom}`} onclick={() => (volet = 'choisir')}>{livre.nom} ▾</button></h2>
    <span>{etat.lus} sur {livre.chapitres} lu{s(etat.lus)}{etat.fois ? ` · livre lu ${etat.fois} fois` : ''}</span>
  </div>
  <Tuiles {l} fois={bilan.fois} ici={place.l === l ? place.c : 0} {coches} onchoisir={toucher} />

  <div class="clavier" style="--col: 3">
    <button type="button" class="touche" aria-pressed={!!coches} onclick={() => (coches = coches ? null : [])}>{coches ? 'Arrêter de cocher' : 'Cocher plusieurs'}</button>
    <button type="button" class="touche" onclick={() => (volet = 'livre')}>Corriger le livre</button>
    <button type="button" class="touche" onclick={() => (volet = 'deja')}>J’ai déjà lu…</button>
  </div>

  {#if annulation}<Annulable message={annulation.message} onannuler={annulation.defaire} onfini={() => (annulation = null)} />{/if}

  <ChoisirLivre ouvert={volet === 'choisir'} {l} fois={bilan.fois} livreSeul onfermer={() => (volet = null)} onchoisir={(i) => { volet = null; choisir(i); }} />

  <Volet ouvert={chapitre !== null} onfermer={() => (chapitre = null)} label="Ce chapitre">
    {#if chapitre !== null}
      <h2>{livre.nom} {chapitre}</h2>
      <p class="discret">{fois ? `Lu ${fois} fois` : 'Pas encore noté comme lu'}</p>
      {#each historique as e (e.id)}
        <div class="lecture"><span>{dire(e.j)}</span><button type="button" class="lien gris" aria-label={`Retirer la lecture : ${dire(e.j)}`} onclick={() => retirerDe(e.id, l, chapitre!)}>Retirer</button></div>
      {/each}
      <button type="button" class="choix fort" onclick={() => routeur.aller(adresse(l, chapitre!))}>Lire</button>
      <button type="button" class="choix" onclick={() => luAujourdhui(chapitre!)}>{fois ? 'Relu aujourd’hui' : 'Lu aujourd’hui'}</button>
      <button type="button" class="choix" onclick={() => avant([[l, chapitre!]])}>{fois ? 'Une lecture de plus, avant' : 'Déjà lu avant'}</button>
    {/if}
  </Volet>

  <Volet ouvert={volet === 'livre'} onfermer={() => (volet = null)} label="Corriger le livre">
    <h2>{livre.nom}</h2>
    <button type="button" class="choix fort" disabled={!restants.length} onclick={() => avant(restants)}>{restants.length ? `Déjà lu : noter les ${restants.length} chapitre${s(restants.length)} qui manquent` : 'Tous les chapitres sont notés'}</button>
    <button type="button" class="choix" onclick={() => avant(chapitresDuLivre(l))}>Compter une lecture complète de plus</button>
    {#if confirme === 'retirer'}
      <button type="button" class="choix danger" onclick={() => retirerUne(chapitresDuLivre(l))}>Oui, retirer une lecture de chaque chapitre</button>
    {:else}
      <button type="button" class="choix" disabled={!etat.lus} onclick={() => (confirme = 'retirer')}>Retirer une lecture du livre</button>
    {/if}
  </Volet>

  <Volet ouvert={volet === 'deja'} onfermer={() => (volet = null)} label="Déjà lu avant">
    <h2>J’ai déjà lu…</h2>
    <p class="discret">Ces lectures comptent dans les totaux, pas dans la journée ni la semaine. Ce qui est déjà noté n’est pas compté deux fois.</p>
    {#each LOTS as lot (lot.nom)}
      {@const manque = lot.ch.filter(([a, b]) => !bilan.fois.get(`${a}.${b}`))}
      <button type="button" class="choix" class:fort={confirme === lot.nom} disabled={!manque.length} onclick={() => (confirme === lot.nom ? avant(manque) : (confirme = lot.nom))}>
        {confirme === lot.nom ? `Confirmer : noter ${manque.length} chapitre${s(manque.length)}` : lot.nom}
      </button>
    {/each}
  </Volet>
</Coque>

<style>
  .nom { min-height: 44px; padding: 0; background: none; border: 0; font: inherit; color: var(--encre); text-align: left; }
  .lecture { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 44px; border-bottom: 1px solid var(--trait); font-size: 15px; }
  .lecture button { min-height: 44px; }
</style>
