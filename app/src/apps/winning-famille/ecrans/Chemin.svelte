<script lang="ts">
  // 6. Un chemin : les pas, le prochain à préparer.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import Sentier from '../dessins/Sentier.svelte';
  import Verset from '../composants/Verset.svelte';
  import Vide from '../composants/Vide.svelte';
  import FormGeste from '../composants/FormGeste.svelte';
  import FormPas from '../composants/FormPas.svelte';
  import { pasCourant } from '../logique.ts';
  import { VERSETS, type Pas, type Prochain } from '../modele.ts';
  import { chemin, fairePas, proche, retirerChemin } from '../magasin.ts';
  import { onglets } from '../onglets.ts';

  let { id }: { id: string } = $props();
  const p = $derived(proche(id));
  const c = $derived(chemin(id));
  const courant = $derived(pasCourant(c ?? undefined));
  const rang = $derived(c && courant ? c.pas.indexOf(courant) + 1 : (c?.pas.length ?? 0));
  let prevoir = $state<Prochain | null>(null);
  let edite = $state<Pas | 'nouveau' | null>(null);
  let sur = $state(false);

  function supprimer() {
    if (!sur) { sur = true; return; }
    routeur.aller('/winning-famille/chemins', true);
    retirerChemin(id);
  }
</script>

<Coque titre={p ? `Pour ${p.nom}` : 'Introuvable'} surtitre={c ? (courant ? `Étape ${rang} sur ${c.pas.length}` : 'Chemin parcouru') : ''} retour="/winning-famille/chemins" onglets={onglets('projets')}
  action={p && courant ? { label: 'Préparer ce pas', onclick: () => (prevoir = { genre: courant.genre, texte: courant.titre }) } : null}
  secondaire={p && courant ? { label: 'C’est fait', onclick: () => fairePas(id, courant) } : null}>
  {#if p && c}
    {#if c.pas.length}<Sentier pas={c.pas} ontouche={(x) => (edite = x)} />{/if}
    <Verset v={VERSETS.chemin} />
    <p class="liens">
      <button type="button" class="lien" onclick={() => (edite = 'nouveau')}>Ajouter un pas</button>
      <a class="lien" href="/winning-famille/proche/{id}">Voir {p.nom}</a>
      <button type="button" class="lien gris" onclick={supprimer}>{sur ? 'Toucher encore pour supprimer' : 'Supprimer le chemin'}</button>
    </p>
    <FormGeste ouvert={!!prevoir} {id} propose={prevoir ?? undefined} onfermer={() => (prevoir = null)} />
    <FormPas proche={id} pas={edite} onfermer={() => (edite = null)} />
  {:else}
    <Vide titre="Pas de chemin ici" texte="Ouvre-en un depuis « Mes chemins »." />
  {/if}
</Coque>

<style>
  .liens { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px 18px; margin: 0; }
  .lien { display: inline-flex; align-items: center; min-height: 36px; }
</style>
