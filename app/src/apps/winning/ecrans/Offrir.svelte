<script lang="ts">
  // « Laisse-lui de quoi lire » : un code à scanner, fabriqué sur le téléphone ; aucun numéro demandé.
  import Coque from '../../commun/Coque.svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { codeQR } from '../qr.ts';
  import { garderOffre, offres, retirerOffre } from '../depot.ts';
  import { normaliserLien } from '../logique.ts';
  import { onglets } from '../onglets.ts';

  const liste = $derived(offres());
  let choix = $state('jean');
  const choisie = $derived(liste.find((o) => o.id === choix) ?? liste[0]);
  const code = $derived(codeQR(choisie.lien));
  const trace = $derived(code ? code.map((l, y) => l.map((noir, x) => (noir ? `M${x + 4} ${y + 4}h1v1h-1z` : '')).join('')).join('') : '');

  let ouvert = $state(false), edite = $state<string | null>(null);
  let titre = $state(''), detail = $state(''), lien = $state('');
  const modifier = (id: string | null) => {
    const o = liste.find((x) => x.id === id);
    edite = id; titre = o?.titre ?? ''; detail = o?.detail ?? ''; lien = o?.lien ?? ''; ouvert = true;
  };
  const trop = $derived(!!lien.trim() && !codeQR(normaliserLien(lien)));
  function garder() {
    choix = garderOffre(edite, { titre: titre.trim(), detail: detail.trim(), lien: normaliserLien(lien) });
    ouvert = false;
  }
  function retirer() { retirerOffre(edite!); choix = 'jean'; ouvert = false; }
</script>

<Coque titre="Laisse-lui de quoi lire" retour="/winning/montrer" onglets={onglets('accueil')}
  action={{ label: 'C’est donné, je note', desactive: !choisie.lien, onclick: () => routeur.aller(`/winning/noter?don=${choisie.id}`) }}>
  {#if code}
    <svg class="code" viewBox="0 0 {code.length + 8} {code.length + 8}" role="img" aria-label="Code à scanner : {choisie.titre}" shape-rendering="crispEdges">
      <rect width="100%" height="100%" fill="#f4f4f1" /><path d={trace} fill="#0e0e0f" />
    </svg>
    <p class="centre discret">On scanne, on garde. Aucun numéro demandé.</p>
  {:else}
    <button type="button" class="carte vide-code" onclick={() => modifier(choisie.id)}>Aucun lien pour « {choisie.titre} ».<br /><b>Ajouter le lien</b></button>
  {/if}

  <div class="pile" role="group" aria-label="Ce que tu laisses">
    {#each liste as o (o.id)}
      <button type="button" class="carte ligne" class:active={o.id === choisie.id} aria-pressed={o.id === choisie.id} onclick={() => (choix = o.id)}>
        <span class="marque" aria-hidden="true"></span>
        <span class="corps"><b>{o.titre}</b><small>{o.lien ? o.detail : 'Lien à ajouter'}</small></span>
      </button>
    {/each}
  </div>
  <div class="liens">
    <button type="button" class="lien" onclick={() => modifier(choisie.id)}>Modifier « {choisie.titre} »</button>
    <button type="button" class="lien" onclick={() => modifier(null)}>Ajouter un lien</button>
  </div>
</Coque>

<Volet ouvert={ouvert} onfermer={() => (ouvert = false)} label={edite ? 'Modifier le lien' : 'Ajouter un lien'}>
  <form class="signet wg formulaire volet" onsubmit={(e) => { e.preventDefault(); garder(); }}>
    <h2>{edite ? 'Modifier' : 'Ajouter un lien'}</h2>
    <label>Titre<input class="champ" bind:value={titre} required /></label>
    <label>Précision<input class="champ" bind:value={detail} placeholder="Facultatif" /></label>
    <label>Lien ou adresse<input class="champ" bind:value={lien} inputmode="url" autocapitalize="off" autocorrect="off" placeholder="https://" /></label>
    {#if trop}<p class="note" role="alert">Trop long pour un code à scanner : raccourcis-le.</p>{/if}
    <button type="submit" class="bouton" disabled={!titre.trim() || trop}>Garder</button>
    {#if edite}
      {@const o = liste.find((x) => x.id === edite)}
      <button type="button" class="lien gris" onclick={retirer}>{o?.deBase ? 'Revenir au contenu de départ' : 'Retirer ce lien'}</button>
    {/if}
  </form>
</Volet>

<style>
  .code { display: block; width: min(260px, 70vw); height: auto; margin: 0 auto 12px; border-radius: 20px; }
  .vide-code { text-align: center; padding: 40px 18px; font-size: 15px; line-height: 2; }
  .marque { flex: none; width: 14px; height: 14px; border-radius: 9px; border: 2px solid var(--gris); }
  .active { border-color: var(--encre) !important; }
  .active .marque { background: var(--encre); border-color: var(--encre); }
  .liens { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 12px; margin-top: 8px; }
  .volet { background: none; }
</style>
