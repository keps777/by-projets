<script lang="ts">
  // Relire : les retraites passées, la plus récente d'abord (spec §39.1).
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { retraites } from '../depot.ts';
  import { duree, dureeTexte, etatDe, jourAvecAnnee, passees, titreDe } from '../logique.ts';
  import { onglets } from '../onglets.ts';

  const liste = $derived(passees(retraites(), aujourdhui()));
</script>

<Coque titre="Relire" surtitre="Mes retraites passées" onglets={onglets('passees')}>
  {#if liste.length}
    <div class="filets">
      {#each liste as r (r.id)}
        <a class="rang r-rang" href="/retraites/fiche/{r.id}">
          <span><b>{titreDe(r)}</b><span class="discret">{jourAvecAnnee(r.jour)} · {etatDe(r) === 'close' ? dureeTexte(duree(r.blocs)) : 'non commencée'}</span>
            {#if r.bilan}<span class="extrait">{r.bilan}</span>{/if}</span>
          <span aria-hidden="true">›</span>
        </a>
      {/each}
    </div>
  {:else}
    <p class="discret">Après ta première retraite clôturée, tu la retrouveras ici.</p>
  {/if}
</Coque>

<style>
  .extrait { margin-top: 4px; font-family: var(--serif); font-size: 16px; line-height: 1.45; display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
</style>
