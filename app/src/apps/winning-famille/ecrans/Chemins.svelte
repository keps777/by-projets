<script lang="ts">
  // 5. Mes chemins : la carte, puis les chemins en cours.
  import Coque from '../../commun/Coque.svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import Carte from '../dessins/Carte.svelte';
  import Vide from '../composants/Vide.svelte';
  import FormProche from '../composants/FormProche.svelte';
  import { pasCourant } from '../logique.ts';
  import { chemins, ouvrirChemin, proches } from '../magasin.ts';
  import { onglets } from '../onglets.ts';

  const gens = $derived(proches());
  const routes = $derived(chemins().flatMap((c) => { const p = gens.find((x) => x.id === c.proche); return p ? [{ p, c }] : []; }));
  const enCours = $derived(routes.filter((r) => pasCourant(r.c)).length);
  const libres = $derived(gens.filter((p) => !routes.some((r) => r.p.id === p.id)));
  let choix = $state(false), ajout = $state(false);

  function nouveau() {
    if (libres.length) choix = true; else ajout = true;
  }
  function ouvrir(id: string) {
    choix = false;
    ouvrirChemin(id);
    routeur.aller(`/winning-famille/chemin/${id}`);
  }
</script>

<Coque titre="Mes chemins" surtitre="{enCours} en cours" action={{ label: 'Nouveau chemin', onclick: nouveau }} onglets={onglets('projets')}>
  <Carte {routes} />
  <div class="pile">
    {#each routes as { p, c } (p.id)}
      <a class="carte chemin" href="/winning-famille/chemin/{p.id}">
        <span class="tete"><b>{p.nom}</b><span class="discret">{pasCourant(c)?.titre ?? 'Chemin parcouru'}</span></span>
        <span class="barres" role="img" aria-label="{c.pas.filter((x) => x.fait).length} pas sur {c.pas.length}">{#each c.pas as x (x.id)}<i class:fait={x.fait}></i>{/each}</span>
      </a>
    {:else}
      <Vide titre="Aucun chemin encore" texte={gens.length ? 'Choisis un proche et avance avec, un pas à la fois.' : 'Un chemin part d’un proche : ajoute-en un.'} />
    {/each}
  </div>
  <Volet ouvert={choix} onfermer={() => (choix = false)} label="Un chemin pour qui ?">
    <div class="form">
      <h2>Pour qui ?</h2>
      {#each libres as p (p.id)}<button type="button" class="carte qui" onclick={() => ouvrir(p.id)}>{p.nom}</button>{/each}
      <button type="button" class="lien" onclick={() => { choix = false; ajout = true; }}>Ajouter un proche</button>
    </div>
  </Volet>
  <FormProche ouvert={ajout} onfermer={() => (ajout = false)} />
</Coque>

<style>
  .chemin { display: flex; flex-direction: column; gap: 10px; padding: 14px 18px; }
  .tete { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
  b { font-family: var(--serif); font-weight: 500; font-size: 20px; }
  .discret { font-size: 13px; text-align: right; }
  .barres { display: flex; gap: 6px; }
  i { flex: 1; height: 4px; border-radius: 2px; background: var(--cadre); }
  i.fait { background: var(--encre); }
  .qui { min-height: 52px; padding: 0 16px; text-align: left; font-size: 16px; font-weight: 600; }
</style>
