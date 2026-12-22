<script lang="ts">
  // Les postes d'un objectif, couverts dans l'ordre de la liste : en blocs, puis la liste à corriger.
  import { ecrireObjectif, nouveau } from '../depot.ts';
  import type { ObjectifSuivi } from '../etat.svelte.ts';
  import { dollars, libelleSur, lireMontant, REFUS_NUMERO } from '../logique/argent.ts';
  import { couverture } from '../logique/objectifs.ts';
  import type { Snippet } from 'svelte';
  import type { Poste } from '../logique/types.ts';
  import Bloc from './Bloc.svelte';
  import Montant from './Montant.svelte';

  let { objectif, milieu }: { objectif: ObjectifSuivi; milieu: Snippet } = $props();
  const postes = $derived(couverture(objectif.postes, objectif.mis));
  // Le premier prend toute la largeur, les suivants deux par rangée.
  const blocs = $derived(postes.map((p, i) => ({ ...p, x: i === 0 || i % 2 === 1 ? 0 : 196, y: i === 0 ? 12 : 124 + Math.floor((i - 1) / 2) * 96, w: i === 0 || (i === postes.length - 1 && i % 2 === 1) ? 380 : 184, h: i === 0 ? 100 : 82 })));
  const hauteur = $derived(blocs.length ? blocs[blocs.length - 1].y + blocs[blocs.length - 1].h + 4 : 0);
  const coupe = (t: string, n: number) => (t.length > n ? t.slice(0, n - 1) + '…' : t);

  let nom = $state('');
  let montant = $state('');
  let erreur = $state('');
  const garder = (l: Poste[]) => {
    const o = $state.snapshot(objectif) as ObjectifSuivi;
    const { mis: _m, aVerser: _a, ...fiche } = o;
    ecrireObjectif({ ...fiche, postes: l.map(({ id, nom, cents }) => ({ id, nom, cents })) });
  };
  function ajouter(e: SubmitEvent) {
    e.preventDefault();
    const cents = lireMontant(montant), titre = nom.trim();
    if (!titre || !cents) { erreur = 'Écris le nom du poste et son montant.'; return; }
    if (!libelleSur(titre)) { erreur = REFUS_NUMERO; return; }
    garder([...objectif.postes, { id: nouveau(), nom: titre, cents }]);
    nom = ''; montant = ''; erreur = '';
  }
  function monter(i: number) {
    const l = [...objectif.postes];
    [l[i - 1], l[i]] = [l[i], l[i - 1]];
    garder(l);
  }
</script>

{#if blocs.length}
  <svg class="dessin" viewBox="0 0 392 {hauteur}" role="img" aria-label={postes.map((p) => `${p.nom} ${dollars(p.cents)}${p.couvert ? ' couvert' : ''}`).join(', ')}>
    {#each blocs as b (b.id)}
      <Bloc x={b.x} y={b.y} w={b.w} h={b.h} p={12} ton={b.couvert ? 'clair' : 'vide'} />
      <text x={b.x + 14} y={b.y + 26} font-size="14" font-weight="600" fill={b.couvert ? 'var(--papier)' : 'var(--gris)'}>{coupe(b.nom, b.w > 200 ? 40 : 18)}</text>
      <text class="serif-titre" x={b.x + 14} y={b.y + b.h - 14} font-size="28" fill={b.couvert ? 'var(--papier)' : 'var(--encre)'}>{dollars(b.cents)}</text>
      {#if b.couvert}<text x={b.x + b.w - 14} y={b.y + b.h - 14} font-size="26" text-anchor="end" fill="var(--papier)">✓</text>{/if}
    {/each}
  </svg>
{/if}

{@render milieu()}

<h2 class="titre-bloc">Postes</h2>
{#each postes as p, i (p.id)}
  <div class="carte ligne">
    <span class="grand"><b>{p.nom}</b><span class="petit">{p.couvert ? 'Couvert' : 'À venir'}</span></span>
    <span class="somme">{dollars(p.cents)}</span>
    {#if i > 0}<button type="button" class="lien gris" aria-label={`Monter ${p.nom}`} onclick={() => monter(i)}>↑</button>{/if}
    <button type="button" class="lien gris" aria-label={`Retirer le poste ${p.nom}`} onclick={() => garder(objectif.postes.filter((x) => x.id !== p.id))}>✕</button>
  </div>
{:else}
  <p class="vide">Découpe l’objectif en postes pour voir ce que ta somme couvre déjà.</p>
{/each}
<form onsubmit={ajouter}>
  <label class="bloc"><span>Nouveau poste</span><input class="champ" bind:value={nom} maxlength="40" /></label>
  <Montant libelle="Montant du poste" bind:valeur={montant} />
  {#if erreur}<p class="alerte" role="alert">{erreur}</p>{/if}
  <button type="submit" class="puce">Ajouter le poste</button>
</form>
