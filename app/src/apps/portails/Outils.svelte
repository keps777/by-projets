<script lang="ts">
  // Le clavier d'un portail : ses outils (ouvrir, ou choisir si `onchoisir`), « Ajouter », et le mode « Modifier ».
  import Signe from '../commun/Signe.svelte';
  import { routeur } from '../../routeur.svelte.ts';
  import { adresseSure, estWeb } from './adresses.ts';
  import { liens, manquants, remettre } from './depot.ts';
  import { colonnes, duPortail, signeDe, type Portail } from './liens.ts';

  let { portail, titre, choisi = null, onchoisir }: { portail: Portail; titre: string; choisi?: string | null; onchoisir?: (id: string) => void } = $props();
  let edition = $state(false);
  const mesLiens = $derived(duPortail(liens(), portail));
  const retires = $derived(manquants(portail));
</script>

<section aria-label={titre}>
  <div class="tete">
    <h2>{titre}</h2>
    <span class="droite"><button type="button" class="action" class:gris={!edition} onclick={() => (edition = !edition)}>{edition ? 'Terminé' : 'Modifier'}</button></span>
  </div>
  <div class="clavier" class:serre={colonnes(mesLiens.length + 1) === 5} style="--col: {colonnes(mesLiens.length + 1)}">
    {#each mesLiens as l (l.id)}
      {#if edition}
        <button type="button" class="touche modifier" aria-label="Corriger {l.nom}" onclick={() => routeur.aller(`/${portail}/lien/${l.id}`)}>
          <span class="crayon"><Signe nom="plume" taille={13} /></span><Signe nom={signeDe(l)} taille={24} /><span class="nom">{l.nom}</span>
        </button>
      {:else if onchoisir}
        <button type="button" class="touche" aria-pressed={choisi === l.id} onclick={() => onchoisir(l.id)}><Signe nom={signeDe(l)} taille={24} /><span class="nom">{l.nom}</span></button>
      {:else}
        <a class="touche" href={adresseSure(l.url)} target={estWeb(l.url) ? '_blank' : undefined} rel="noopener noreferrer"><Signe nom={signeDe(l)} taille={24} /><span class="nom">{l.nom}</span></a>
      {/if}
    {/each}
    <a class="touche" href="/{portail}/ajouter"><Signe nom="plus" taille={24} /><span class="nom">Ajouter</span></a>
  </div>
  {#if edition && retires.length}
    <p class="petit"><button type="button" class="action" onclick={() => remettre(portail)}>Remettre les outils d’origine</button> · {retires.map((l) => l.nom).join(', ')}</p>
  {/if}
</section>
