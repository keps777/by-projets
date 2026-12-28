<script lang="ts">
  import Coque from '../../../commun/Coque.svelte';
  import Feuillet from '../../composants/Feuillet.svelte';
  import type { Saisir } from '../../composants/feuillet.ts';
  import Rang from '../../composants/Rang.svelte';
  import { cocherConsigne, consignes } from '../../depot.ts';
  import { ETATS, nomEtat, parEtat } from '../../dirigeant.ts';
  import { jourEnMots, nomDe } from '../../logique.ts';
  import { prenom } from '../../magasin.ts';
  import { aujourdhui } from '../../../../data/temps.svelte.ts';
  import { onglets } from '../../onglets.ts';
  import { saisirConsigne } from './saisies.ts';

  const liste = $derived(consignes.tous());
  const groupes = $derived(ETATS.map((e) => ({ ...e, lignes: parEtat(liste, e.id) })).filter((g) => g.lignes.length));
  let saisie = $state<Saisir | null>(null);
  const titres = { a_faire: 'À faire', en_cours: 'En cours', faite: 'Faites' };
</script>

<Coque relief surtitre={`${nomDe(prenom())} et Moi`} titre="Ses consignes" action={{ label: 'Noter une consigne', onclick: () => (saisie = saisirConsigne()) }} onglets={onglets('consignes')}>
  {#each groupes as g (g.id)}
    <h2>{titres[g.id]}</h2>
    <section class="epaisse" aria-label={titres[g.id]}>
      {#each g.lignes as c (c.id)}
        <Rang texte={c.texte} coche={c.etat === 'faite'} oncoche={() => cocherConsigne(c.id)} onouvrir={() => (saisie = saisirConsigne(c))}
          petit={c.faite ? `Faite le ${jourEnMots(c.faite, aujourdhui())}` : `Reçue le ${jourEnMots(c.cree, aujourdhui())}`}
          etiquette={nomEtat(c.etat)} rouge={c.etat === 'a_faire'} />
      {/each}
    </section>
  {:else}
    <p class="discret vide-ligne">Quand il te demande quelque chose, note-le ici. Coche quand c’est fait.</p>
  {/each}
</Coque>

<Feuillet {saisie} onfermer={() => (saisie = null)} />
