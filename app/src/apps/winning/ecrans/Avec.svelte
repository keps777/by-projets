<script lang="ts">
  // « Que te dit-on ? » : les objections les plus entendues en grandes bulles, les autres à la recherche.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { OUVERTURE, REPONSES, chercher, reponseParId } from '../contenu/reponses.ts';
  import { onglets } from '../onglets.ts';

  // Centre, rayon et corps des six bulles (cadre 392 × 448), dans l'ordre des réponses qui en ont une.
  const PLACES = [[114, 114, 112, 30], [312, 82, 78, 21], [299, 256, 90, 25], [103, 320, 85, 21], [230, 395, 48, 19], [339, 398, 49, 15]];
  const bulles = REPONSES.filter((r) => r.bulle).map((r, i) => ({ r, x: PLACES[i][0], y: PLACES[i][1], rayon: PLACES[i][2], corps: PLACES[i][3], lignes: r.bulle!.length }));
  const autres = REPONSES.filter((r) => !r.bulle && r.id !== OUVERTURE);
  const ouverture = reponseParId(OUVERTURE)!;
  let saisie = $state('');
  const trouvees = $derived(chercher(saisie));
</script>

<Coque titre="Que te dit-on ?" retour="/winning" onglets={onglets('accueil')}
  action={{ label: 'L’Évangile en 3 minutes', onclick: () => routeur.aller('/winning/montrer') }}>
  <input class="champ" type="search" aria-label="Chercher une réponse" placeholder="Un mot, une objection, un verset" bind:value={saisie} />

  {#if saisie.trim()}
    <div class="pile">
      {#each trouvees as r (r.id)}
        <a class="carte ligne" href="/winning/reponse/{r.id}"><span class="corps"><b>{r.titre}</b><small>{r.image.nom} · {r.verset.ref}</small></span><span class="droite">›</span></a>
      {:else}<p class="vide">Rien pour ces mots. Ouvre l’Évangile en 3 minutes, ou essaie un seul mot.</p>{/each}
    </div>
  {:else}
    <nav class="bulles" aria-label="Les objections les plus entendues">
      {#each bulles as b, i (b.r.id)}
        <a href="/winning/reponse/{b.r.id}" class:pleine={i === 0} aria-label={b.r.titre}
          style="left: {((b.x - b.rayon) / 3.92)}%; top: {((b.y - b.rayon) / 4.48)}%; width: {(b.rayon / 1.96)}%; font-size: {(b.corps / 3.92)}cqw">
          <span>{#each b.r.bulle! as l, j (j)}{#if j}<br />{/if}{l}{/each}</span>
        </a>
      {/each}
    </nav>
    <a class="carte ligne" href="/winning/reponse/{OUVERTURE}">
      <span class="corps"><b>Ouvrir la conversation</b><small>« {ouverture.demander} »</small></span><span class="droite">›</span>
    </a>
    <div class="bloc">
      <p class="rubrique">On te dit aussi</p>
      <div class="filets">
        {#each autres as r (r.id)}<a class="rang" href="/winning/reponse/{r.id}"><span>{r.titre}</span><span aria-hidden="true">›</span></a>{/each}
      </div>
    </div>
  {/if}
</Coque>

<style>
  .bulles { position: relative; container-type: inline-size; width: 100%; max-width: 392px; aspect-ratio: 392 / 448; margin: 12px auto; }
  .bulles a { position: absolute; box-sizing: border-box; aspect-ratio: 1; border-radius: 50%; display: flex; align-items: center; justify-content: center; text-align: center; background: var(--carte-papier); border: 1px solid var(--trait); color: var(--encre); font-family: var(--serif); font-weight: 500; line-height: 1.12; }
  .bulles a.pleine { background: var(--encre); border-color: var(--encre); color: var(--papier); }
</style>
