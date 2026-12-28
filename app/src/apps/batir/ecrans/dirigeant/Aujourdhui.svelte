<script lang="ts">
  // Aujourd'hui, avec un dirigeant : prier pour lui, mon point, ses consignes, les raccourcis.
  import Coque from '../../../commun/Coque.svelte';
  import { lienAppel } from '../../../perseverer/telephone.ts';
  import { aujourdhui } from '../../../../data/temps.svelte.ts';
  import Aussi from '../../composants/Aussi.svelte';
  import Feuillet from '../../composants/Feuillet.svelte';
  import type { Saisir } from '../../composants/feuillet.ts';
  import Message, { type Brouillon } from '../../composants/Message.svelte';
  import Prie from '../../composants/Prie.svelte';
  import Rang from '../../composants/Rang.svelte';
  import { cocherConsigne, consignes, demandes, nouvelId } from '../../depot.ts';
  import { consignesDuJour, nomEtat } from '../../dirigeant.ts';
  import { nomDe } from '../../logique.ts';
  import { base, ecrireProfil, prenom, telephone } from '../../magasin.ts';
  import { surtitreDe } from '../../liens.ts';
  import { onglets } from '../../onglets.ts';
  import Point from './Point.svelte';
  import { saisirConsigne } from './saisies.ts';

  const auj = $derived(aujourdhui());
  const montrees = $derived(consignesDuJour(consignes.tous(), auj));
  const appel = $derived(lienAppel(telephone()));
  let saisie = $state<Saisir | null>(null), brouillon = $state<Brouillon | null>(null);

  const numero = () => {
    saisie = { titre: 'Son numéro', champs: [{ cle: 'tel', label: 'Téléphone (avec l’indicatif)', type: 'tel', valeur: telephone(), facultatif: true }], garder: (v) => ecrireProfil({ tel: v.tel }) };
  };
  const ecrire = () => { brouillon = { titre: 'Lui écrire', texte: 'Bonjour. ' }; };
  const conseil = () => {
    brouillon = {
      titre: 'Demander conseil', texte: 'J’ai besoin d’un conseil sur : ',
      autres: [{ nom: 'Garder pour notre rencontre', faire: (t) => { if (t.trim()) demandes.garder({ id: nouvelId(), texte: t.trim(), cree: auj }); } }]
    };
  };
</script>

<Coque relief surtitre={surtitreDe('dirigeant')} titre={`${nomDe(prenom())} et Moi`} retour="/batir" onglets={onglets('')}>
  <Prie genre="dirigeant" />
  <Point />

  <section class="epaisse" aria-label="Ses consignes">
    <p class="rubrique">Ses consignes</p>
    {#each montrees as c (c.id)}
      <Rang texte={c.texte} coche={c.etat === 'faite'} oncoche={() => cocherConsigne(c.id)} onouvrir={() => (saisie = saisirConsigne(c))}
        etiquette={nomEtat(c.etat)} rouge={c.etat === 'a_faire'} />
    {/each}
    <button type="button" class="bt-ajout" onclick={() => (saisie = saisirConsigne())}>+ Noter une consigne</button>
  </section>

  <div class="clavier" style="--col: 4">
    <button type="button" class="touche" onclick={ecrire}>Écrire</button>
    {#if appel}<a class="touche" href={appel}>Appeler</a>{:else}<button type="button" class="touche" onclick={numero}>Appeler</button>{/if}
    <a class="touche" href="/donner">Donner</a>
    <button type="button" class="touche" onclick={conseil}>Demander conseil</button>
  </div>
  {#if appel}<div class="liens"><button type="button" class="lien gris" onclick={numero}>Changer son numéro</button><a class="lien" href={`${base()}/rencontres`}>Notre prochaine rencontre</a></div>{/if}

  <Aussi />
</Coque>

<Feuillet {saisie} onfermer={() => (saisie = null)} />
<Message {brouillon} onfermer={() => (brouillon = null)} />
