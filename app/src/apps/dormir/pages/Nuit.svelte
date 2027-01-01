<script lang="ts">
  // Une nuit : l'ajouter, la corriger, dire comment on a dormi (spec §50).
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { annulerCoucher, garder, nuit, reglages, retirer } from '../depot.svelte.ts';
  import { composer, duree, heure, heureDe, jourDe, minutes, coucherVise, type Nuit } from '../logique.ts';

  const q = new URLSearchParams(routeur.recherche);
  const cle = q.get('c') ?? undefined;
  const oubli = q.get('oubli');
  const matin = q.get('matin') === '1';
  const existante = cle ? nuit(cle) : null;
  const r = reglages();

  let jour = $state<string>(jourDe(existante?.lever ?? new Date().toISOString()));
  let debut = $state(heure(existante ? heureDe(existante.coucher) : oubli ? heureDe(oubli) : coucherVise(r)));
  let fin = $state(heure(existante ? heureDe(existante.lever) : r.lever));
  let qualite = $state<Nuit['qualite']>(existante?.qualite);
  let confirmer = $state(false);

  // Des heures inchangées gardent les instants exacts.
  const saisie = $derived.by(() => {
    const e = existante;
    if (e && jour === jourDe(e.lever) && debut === heure(heureDe(e.coucher)) && fin === heure(heureDe(e.lever))) return { coucher: e.coucher, lever: e.lever };
    return composer(jour as never, debut, fin);
  });
  const repli = cle && !matin ? '/dormir/nuits' : '/dormir';

  function noter() {
    if (!saisie) return;
    garder({ ...saisie, ...(qualite ? { qualite } : {}) }, cle);
    if (oubli) annulerCoucher();
    routeur.retour(repli);
  }
  function enlever() { retirer(cle!); routeur.retour(repli); }
</script>

<Coque titre={matin ? 'Bonjour.' : cle ? 'Corriger' : 'Une nuit'} surtitre={oubli ? 'À quelle heure t’es-tu levé ?' : matin ? 'Ta nuit est notée' : ''} retour={repli} relief
  action={{ label: 'Garder', onclick: noter, desactive: !saisie }}>
  <p class="grand" role="status">{saisie ? duree(minutes(saisie)) : '—'}</p>
  {#if !saisie}<p class="discret">Entre 20 minutes et 18 heures.</p>{/if}
  <label>Jour du lever<input class="champ" type="date" bind:value={jour} /></label>
  <div class="deux">
    <label>Couché à<input class="champ" type="time" bind:value={debut} /></label>
    <label>Levé à<input class="champ" type="time" bind:value={fin} /></label>
  </div>
  <fieldset>
    <legend>Comment as-tu dormi ?</legend>
    <div class="clavier" style="--col: 3">
      {#each ['Mal', 'Correct', 'Bien'] as mot, i (mot)}
        <button type="button" class="touche" aria-pressed={qualite === i + 1} onclick={() => (qualite = qualite === i + 1 ? undefined : ((i + 1) as 1 | 2 | 3))}>{mot}</button>
      {/each}
    </div>
  </fieldset>
  {#if cle}
    {#if confirmer}<button type="button" class="lien" onclick={enlever}>Oui, retirer cette nuit</button>
    {:else}<button type="button" class="lien gris" onclick={() => (confirmer = true)}>Retirer cette nuit</button>{/if}
  {/if}
</Coque>

<style>
  .grand { margin: 0 0 12px; font: 500 56px/1 var(--serif); }
  label { display: block; margin-bottom: 14px; font-size: 13px; color: var(--gris); }
  label input { margin-top: 6px; display: block; min-height: 50px; }
  .deux { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  fieldset { border: 0; padding: 0; margin: 6px 0 0; }
  legend { font-size: 13px; color: var(--gris); margin-bottom: 8px; }
</style>
