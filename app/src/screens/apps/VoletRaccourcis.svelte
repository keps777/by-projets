<script lang="ts">
  // Comment créer les raccourcis iOS que lancent les tuiles « raccourci » (spec §49).
  import Volet from '../../ui/Volet.svelte';
  import { copierTexte } from '../rapports/partage.ts';
  import { dire } from '../../ui/toast.svelte.ts';
  import { nomRaccourci } from './adresses.ts';
  import type { Lien } from './logique.ts';

  let { liens, onfermer }: { liens: Lien[]; onfermer: () => void } = $props();
  const noms = $derived([...new Set(liens.flatMap((l) => nomRaccourci(l.url) ?? []))]);
  async function copier(nom: string) {
    dire((await copierTexte(nom)) ? 'Nom copié.' : 'Copie impossible.');
  }
</script>

<Volet ouvert {onfermer} label="Créer les raccourcis">
  <h2 class="titre">Créer les raccourcis</h2>
  <p class="muted">Certaines applications, comme l’appareil photo, n’ont pas d’adresse sûre. La tuile lance alors un raccourci iOS qui les ouvre. À faire une seule fois par application :</p>
  <ol>
    <li>Ici, touche « Copier » à côté du nom voulu.</li>
    <li>Touche « Nouveau raccourci » ci-dessous.</li>
    <li>Ajoute l’action « Ouvrir l’app », puis choisis l’application.</li>
    <li>Renomme le raccourci : colle le nom, sans rien changer.</li>
    <li>Termine, reviens ici : la tuile marche.</li>
  </ol>
  <a class="principal" href="shortcuts://create-shortcut">Nouveau raccourci</a>
  <ul>
    {#each noms as nom (nom)}
      <li><span>{nom}</span><button type="button" class="second" aria-label="Copier « {nom} »" onclick={() => void copier(nom)}>Copier</button></li>
    {/each}
  </ul>
</Volet>

<style>
  p { font-size: 14px; line-height: 1.5; }
  ol { margin: 0; padding-left: 20px; font-size: 14px; line-height: 1.6; }
  ul { margin: 0; padding: 0; list-style: none; }
  ul li { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 52px; border-top: 1px solid var(--ligne); font-size: 14px; }
</style>
