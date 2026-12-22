<script lang="ts">
  // « Jour difficile » : une seule chose, la plus petite, ou rester juste là.
  import Coque from '../../commun/Coque.svelte';
  import Verset from '../composants/Verset.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { ajouterLigne, cleLibre } from '../magasin.svelte.ts';
  import { phraseLibre } from '../logique.ts';
  import { ISOLES } from '../contenu/refs.ts';
  import { commencer } from '../etat.svelte.ts';

  let texte = $state('');
  function dire() {
    const phrase = phraseLibre(texte);
    if (!phrase) return;
    ajouterLigne({ cle: cleLibre('difficile'), texte: phrase });
    routeur.aller('/priere/psaume');
  }
</script>

<Coque titre="Viens tel quel." surtitre="Jour difficile" retour="/priere"
  action={{ label: 'Le lui dire', desactive: !texte.trim(), onclick: dire }}
  secondaire={{ label: 'Aujourd’hui, je reste juste là', onclick: () => commencer('/priere/temps') }}>
  <Verset ref={ISOLES.difficile} taille="grand" />
  <label><span>Une seule grâce. La plus petite.</span>
    <input class="champ" placeholder="Merci pour…" enterkeyhint="done" bind:value={texte} onkeydown={(e) => { if (e.key === 'Enter') dire(); }} /></label>
  <p class="rubrique">Si rien ne vient</p>
  <div class="filets">
    {#each [ISOLES.abattu, ISOLES.repos, ISOLES.soupirs, ISOLES.porter] as ref (ref)}<div class="v"><Verset {ref} taille="petit" /></div>{/each}
  </div>
</Coque>

<style>
  label { display: flex; flex-direction: column; gap: 8px; margin: 26px 0; font-weight: 600; }
  .v { padding: 14px 0; }
  .rubrique { margin: 0; }
</style>
