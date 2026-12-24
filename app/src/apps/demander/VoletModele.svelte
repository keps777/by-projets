<script lang="ts">
  import { untrack } from 'svelte';
  import Feuille from '../portails/Feuille.svelte';
  import { MARQUE, type Modele } from '../portails/demander.ts';
  import { enregistrerModele, supprimerModele } from '../portails/depot.ts';

  let { modele, onfermer }: { modele: Modele | null; onfermer: () => void } = $props();
  const depart = untrack(() => modele);
  let nom = $state(depart?.nom ?? '');
  let description = $state(depart?.description ?? '');
  let texte = $state(depart?.texte ?? '');

  function enregistrer() {
    enregistrerModele({ id: depart?.id, nom, description, texte });
    onfermer();
  }
</script>

<Feuille titre={depart ? 'Corriger le modèle' : 'Nouveau modèle'} valide={!!nom.trim() && !!texte.trim()} onvalider={enregistrer} {onfermer}
  quoi="ce modèle" onsupprimer={depart ? () => { supprimerModele(depart.id); onfermer(); } : undefined}>
  <label><span class="rubrique">Nom</span><input class="champ" type="text" maxlength="60" bind:value={nom} /></label>
  <label><span class="rubrique">En deux mots (facultatif)</span><input class="champ" type="text" maxlength="80" bind:value={description} /></label>
  <label><span class="rubrique">Texte du modèle</span><textarea class="champ" rows="5" bind:value={texte}></textarea></label>
  <p class="petit">Écris {MARQUE} là où ta demande doit aller ; sinon elle sera ajoutée à la fin.</p>
</Feuille>
