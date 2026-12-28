<script lang="ts">
  // Aujourd'hui, avec un codisciple : le défi, la prière, les vrais échanges, les raccourcis.
  import Coque from '../../../commun/Coque.svelte';
  import { lienAppel } from '../../../perseverer/telephone.ts';
  import { aujourdhui } from '../../../../data/temps.svelte.ts';
  import Aussi from '../../composants/Aussi.svelte';
  import Feuillet from '../../composants/Feuillet.svelte';
  import type { Saisir } from '../../composants/feuillet.ts';
  import { conseilEchange, sansEchange } from '../../codisciple.ts';
  import { basculerEchange, echanges, sujets } from '../../depot.ts';
  import { surtitreDe } from '../../liens.ts';
  import { nomDe } from '../../logique.ts';
  import { ecrireProfil, moments, prenom, telephone } from '../../magasin.ts';
  import { onglets } from '../../onglets.ts';
  import Defi from './Defi.svelte';
  import Sujets from './Sujets.svelte';
  import { saisirSujet } from './saisies.ts';

  const auj = $derived(aujourdhui());
  const tous = $derived(sujets.tous().filter((s) => !s.exauce));
  const pourLui = $derived(tous.filter((s) => s.pour === 'eux').slice(-3));
  const pourMoi = $derived(tous.filter((s) => s.pour === 'moi').slice(-2));
  const silence = $derived(sansEchange([...echanges(), ...moments().filter((m) => m.vecu).map((m) => m.jour)], auj));
  const conseil = $derived(conseilEchange(silence));
  const appel = $derived(lienAppel(telephone()));
  let saisie = $state<Saisir | null>(null);

  const numero = () => {
    saisie = { titre: 'Son numéro', champs: [{ cle: 'tel', label: 'Téléphone (avec l’indicatif)', type: 'tel', valeur: telephone(), facultatif: true }], garder: (v) => ecrireProfil({ tel: v.tel }) };
  };
</script>

<Coque relief surtitre={surtitreDe('codisciple')} titre={`${nomDe(prenom())} et Moi`} retour="/batir" onglets={onglets('')}>
  <Defi />

  <section class="epaisse" aria-label="Prions l’un pour l’autre">
    <p class="rubrique">Prions l’un pour l’autre</p>
    <Sujets liste={pourLui} pour="eux" court onouvrir={(s) => (saisie = saisirSujet('eux', s))} />
    <Sujets liste={pourMoi} pour="moi" court onouvrir={(s) => (saisie = saisirSujet('moi', s))} />
    <div class="bt-ajouts">
      <button type="button" class="bt-ajout" onclick={() => (saisie = saisirSujet('eux'))}>+ Pour lui</button>
      <button type="button" class="bt-ajout" onclick={() => (saisie = saisirSujet('moi'))}>+ Pour moi</button>
    </div>
  </section>

  <button type="button" class="epaisse ligne-carte" onclick={basculerEchange}>
    <span class="pastille" class:rouge={silence !== null && silence >= 3} aria-hidden="true">{silence ?? '·'}</span>
    <span class="corps"><strong>{conseil.titre}</strong><small>{conseil.suite}</small></span>
  </button>

  <div class="clavier" style="--col: 3">
    {#if appel}<a class="touche" href={appel}>Appeler</a>{:else}<button type="button" class="touche" onclick={numero}>Appeler</button>{/if}
    <a class="touche" href="/ensemble">Prier à deux</a>
    <a class="touche" href="/winning">Sortir gagner</a>
  </div>
  {#if appel}<div class="liens"><button type="button" class="lien gris" onclick={numero}>Changer son numéro</button></div>{/if}

  <figure>
    <blockquote>« Le fer s’aiguise par le fer, et un homme ranime le visage de son ami. »</blockquote>
    <figcaption>Proverbes 27:17 · Darby</figcaption>
  </figure>

  <Aussi />
</Coque>

<Feuillet {saisie} onfermer={() => (saisie = null)} />

<style>
  .bt-ajouts { display: flex; gap: 20px; border-top: 1px solid var(--trait); }
  .bt-ajouts .bt-ajout { width: auto; border: 0; padding: 6px 0 0; }
</style>
