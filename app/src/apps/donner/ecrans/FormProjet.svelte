<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import Oeil from '../composants/Oeil.svelte';
  import Supprimer from '../composants/Supprimer.svelte';
  import { ecrireProjet, nouveau, projet, supprimerProjet } from '../depot.ts';
  import { borner } from '../logique.ts';
  import { champMontant, lireMontant } from '../montant.ts';
  import type { Etape } from '../modele.ts';

  let { id = '' }: { id?: string } = $props();
  const ancien = (() => (id ? projet(id) : null))();
  const debut = ancien?.compteur ?? null;

  let titre = $state(ancien?.titre ?? '');
  let pour = $state(ancien?.pour ?? '');
  let jour = $state(ancien?.jour ?? '');
  let forme = $state<'table' | 'objets' | null>(debut?.forme ?? null);
  let libelle = $state(debut?.libelle ?? '');
  let total = $state(debut?.total ?? 6);
  let fait = $state(debut?.fait ?? 0);
  let etapes = $state<Etape[]>((ancien?.etapes ?? []).map((e) => ({ ...e })));
  let budget = $state(champMontant(ancien?.budget ?? null));
  let depense = $state(champMontant(ancien?.depense ?? null));
  let voir = $state(!ancien || (ancien.budget === null && ancien.depense === null));

  const illisible = (s: string) => !!s.trim() && s.trim() !== '0' && lireMontant(s) === null;
  const complet = $derived(!!titre.trim() && !illisible(budget) && !illisible(depense));

  function enregistrer() {
    if (!complet) return;
    const n = borner(Number(total), 1, 500);
    const p = ecrireProjet({
      id: ancien?.id ?? nouveau(), titre: titre.trim(), pour: pour.trim(), jour: jour || null,
      etapes: etapes.filter((e) => e.titre.trim()).map((e) => ({ ...e, titre: e.titre.trim() })),
      compteur: forme ? { forme, libelle: libelle.trim() || (forme === 'table' ? 'Places' : 'Réunis'), total: n, fait: borner(Number(fait), 0, n) } : null,
      budget: lireMontant(budget), depense: lireMontant(depense)
    });
    if (ancien) routeur.retour(`/donner/projet/${p.id}`);
    else routeur.aller(`/donner/projet/${p.id}`, true);
  }
  function effacer() {
    if (ancien) supprimerProjet(ancien.id);
    routeur.aller('/donner/projets', true);
  }
</script>

<Coque titre={ancien ? 'Modifier' : 'Nouveau projet'} retour="/donner/projets" action={{ label: 'Enregistrer', onclick: enregistrer, desactive: !complet }}>
  <div class="dn-champs">
    <label for="dn-titre">Titre</label>
    <input id="dn-titre" class="champ" maxlength="60" bind:value={titre} />
    <label for="dn-pour">Pour qui</label>
    <input id="dn-pour" class="champ" maxlength="60" bind:value={pour} />
    <label for="dn-date">Date (facultative)</label>
    <input id="dn-date" class="champ" type="date" bind:value={jour} />
  </div>

  <h2 class="rubrique dn-section">À compter</h2>
  <div class="dn-choix">
    <button type="button" aria-pressed={forme === null} onclick={() => (forme = null)}>Rien</button>
    <button type="button" aria-pressed={forme === 'table'} onclick={() => (forme = 'table')}>Des places</button>
    <button type="button" aria-pressed={forme === 'objets'} onclick={() => (forme = 'objets')}>Des choses</button>
  </div>
  {#if forme}
    <div class="dn-champs">
      <label for="dn-libelle">Ce que tu comptes</label>
      <input id="dn-libelle" class="champ" maxlength="40" placeholder={forme === 'table' ? 'Places confirmées' : 'Manteaux, repas…'} bind:value={libelle} />
      <label for="dn-total">Objectif</label>
      <input id="dn-total" class="champ" type="number" inputmode="numeric" min="1" max="500" bind:value={total} />
      <label for="dn-fait">Déjà là</label>
      <input id="dn-fait" class="champ" type="number" inputmode="numeric" min="0" max="500" bind:value={fait} />
    </div>
  {/if}

  <h2 class="rubrique dn-section">Étapes</h2>
  <div class="dn-pile">
    {#each etapes as e, i (e.id)}
      <div class="etape">
        <input class="champ" maxlength="40" aria-label={`Étape ${i + 1}`} bind:value={e.titre} />
        <button type="button" class="puce" aria-label={`Retirer l’étape ${i + 1}`} onclick={() => (etapes = etapes.filter((x) => x.id !== e.id))}>✕</button>
      </div>
    {/each}
  </div>
  <button type="button" class="lien" onclick={() => etapes.push({ id: nouveau(), titre: '', fait: false })}>Ajouter une étape</button>

  <div class="dn-entre dn-section">
    <h2 class="rubrique">Argent (facultatif)</h2>
    <Oeil bind:voir montrer="Afficher" masquer="Masquer" />
  </div>
  <div class="dn-champs">
    <label for="dn-budget">Budget en dollars</label>
    <input id="dn-budget" class="champ" type={voir ? 'text' : 'password'} inputmode="decimal" autocomplete="off" bind:value={budget} />
    <label for="dn-depense">Déjà dépensé</label>
    <input id="dn-depense" class="champ" type={voir ? 'text' : 'password'} inputmode="decimal" autocomplete="off" bind:value={depense} />
  </div>

  {#if ancien}<Supprimer libelle="Supprimer ce projet" confirmer={effacer} />{/if}
</Coque>

<style>
  .etape { display: flex; gap: 8px; align-items: center; }
  .etape .puce { flex: none; min-width: 44px; min-height: 44px; }
  .dn-entre h2 { margin: 0; }
</style>
