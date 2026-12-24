<script lang="ts">
  // Ajouter une appli, ou corriger un lien : son adresse, son nom, sa touche en volume, son portail (spec §37).
  import { untrack } from 'svelte';
  import Coque from '../commun/Coque.svelte';
  import Signe from '../commun/Signe.svelte';
  import { SIGNES } from '../commun/signes.ts';
  import { routeur } from '../../routeur.svelte.ts';
  import { dire } from '../../ui/toast.svelte.ts';
  import { adresseSure } from './adresses.ts';
  import { enregistrerLien, lien, supprimerLien } from './depot.ts';
  import { PORTAILS, nomPropose, signeDe, type Portail } from './liens.ts';
  import { aPlat, bloc, iso } from './iso.ts';
  import { court } from './ouvrage.ts';
  import Supprimer from './Supprimer.svelte';

  let { portail, id }: { portail: Portail; id?: string } = $props();
  const depart = untrack(() => (id ? lien(id) : null));
  let url = $state(depart?.url ?? '');
  let nom = $state(depart?.nom ?? '');
  let cible = $state<Portail>(untrack(() => depart?.portail ?? portail));
  let nomEcrit = $state(!!depart);

  const sure = $derived(adresseSure(url));
  const affiche = $derived((nomEcrit ? nom : nomPropose(url)).trim());
  const signe = $derived(signeDe({ url: sure ?? '', portail: cible, id }));
  const nomPortail = $derived(PORTAILS.find((p) => p.id === cible)!.nom);
  const cube = bloc(196, 40, 0, 0, 0, 78, 78, 28);
  const [sx, sy] = iso(196, 40, 39, 39, 28);

  function enregistrer() {
    if (!enregistrerLien({ id, portail: cible, nom: affiche, url })) return;
    dire(id ? 'Enregistré' : `Ajouté à ${nomPortail}`);
    routeur.retour(`/${portail}`);
  }
</script>

<Coque relief titre={id ? 'Corriger l’appli' : 'Ajouter une appli'} surtitre={PORTAILS.find((p) => p.id === portail)!.nom} retour="/{portail}"
  action={{ label: id ? 'Enregistrer' : `Ajouter à ${nomPortail}`, onclick: enregistrer, desactive: !sure || !affiche }}>
  <form class="formulaire" onsubmit={(e) => { e.preventDefault(); enregistrer(); }}>
    <label><span class="rubrique">Colle son lien</span>
      <input class="champ" type="text" inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="https://…" bind:value={url} />
    </label>
    {#if url.trim() && !sure}<p class="erreur" role="alert">Cette adresse n’est pas permise. Colle un lien https://, tel:, mailto:, sms: ou celui d’une application connue.</p>{/if}
    <label><span class="rubrique">Son nom</span>
      <input class="champ" type="text" maxlength="40" value={nomEcrit ? nom : nomPropose(url)} oninput={(e) => { nomEcrit = true; nom = e.currentTarget.value; }} />
    </label>
  </form>

  <svg class="scene touche-volume" viewBox="0 0 392 164" role="img" aria-label={affiche ? `La nouvelle touche : ${affiche}` : 'La nouvelle touche, encore sans nom'}>
    <ellipse class="sol" cx="196" cy="112" rx="112" ry="28" />
    {#if sure}
      <path class="moyen-1" d={cube.gauche} /><path class="moyen-3" d={cube.droite} /><path class="fort-1" d={cube.dessus} />
      <g transform={aPlat([sx, sy])}><path class="glyphe" transform="translate(-24 -24) scale(2)" d={SIGNES[signe]} /></g>
    {:else}
      <path class="vide-forme" d={cube.gauche} /><path class="vide-forme" d={cube.droite} /><path class="vide-forme" d={cube.dessus} />
    {/if}
    <text class="titre" class:gris={!affiche} x="196" y="158" text-anchor="middle" font-size="20">{affiche ? court(affiche, 24) : 'Sa touche'}</text>
  </svg>

  <div class="tete"><h2>Dans quel portail ?</h2></div>
  <div class="clavier" style="--col: 3">
    {#each PORTAILS as p (p.id)}
      <button type="button" class="touche" aria-pressed={cible === p.id} onclick={() => (cible = p.id)}><Signe nom={p.signe} taille={26} />{p.nom}</button>
    {/each}
  </div>

  {#if id}
    <div class="bas"><Supprimer quoi="cette appli" onsupprimer={() => { supprimerLien(id); dire('Appli supprimée'); routeur.retour(`/${portail}`); }} /></div>
  {/if}
</Coque>

<style>
  .scene.touche-volume { margin-top: 18px; max-height: 164px; }
  .scene .glyphe { fill: none; stroke: var(--sur-fort); stroke-width: 1.7; stroke-linecap: round; }
  .bas { display: flex; justify-content: center; }
</style>
