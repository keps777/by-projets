<script lang="ts">
  // « Donner. » : ce qui est à donner maintenant, d'une touche ; les engagements ; les derniers dons.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { dateLongue } from '../../finances/logique/dates.ts';
  import CarteEngagement from '../composants/CarteEngagement.svelte';
  import LigneDon from '../composants/LigneDon.svelte';
  import Voir from '../composants/Voir.svelte';
  import { marquer } from '../depot.ts';
  import { vue } from '../etat.svelte.ts';
  import { montantVu, totalReste, type Du } from '../logique.ts';
  import { BASE, onglets } from '../onglets.ts';

  let voir = $state(false);
  const total = $derived(totalReste(vue.dus));
  const titreDe = (id: string) => vue.engagements.find((e) => e.id === vue.notes[id]?.engagement)?.titre ?? '';
  const nomDe = (d: Du) => d.revenu ? d.nom : `${d.nom} · paie du ${dateLongue(d.jour)}`;
  const ficheDe = (d: Du) => vue.dons.find((x) => x.id === (d.revenu ? `dime-rev-${d.revenu}` : d.cle));
  const donne = (d: Du) => vue.dons.filter((x) => x.type === d.type && x.paie === d.paie).reduce((t, x) => t + x.cents, 0);

  function donner(d: Du) {
    marquer(d, vue.jour);
    dire('C’est noté. Dieu aime celui qui donne avec joie.');
  }
</script>

<Coque relief titre="Donner." surtitre="Donner à Dieu" action={{ label: 'Noter un don', onclick: () => routeur.aller(`${BASE}/noter`) }} onglets={onglets('jour')}>
  <p class="ecriture">« Honore l’Éternel avec tes biens, et avec les prémices de tout ton revenu. » <span class="discret">Proverbes 3:9</span></p>
  <Voir bind:voir />

  {#if vue.dus.length}
    <section class="epaisse inverse" aria-label="À donner maintenant">
      <p class="rubrique">À donner maintenant</p>
      <p class="total">{total ? montantVu(total, voir) : 'Tout est donné.'}</p>
    </section>
    {#each vue.dus as d (d.cle)}
      {#if d.reste}
        <button type="button" class="epaisse ligne-carte" onclick={() => donner(d)}>
          <span class="pastille" aria-hidden="true"></span>
          <span class="corps"><strong>{nomDe(d)}</strong><small>{d.reste < d.du ? 'Il en reste · ' : ''}toucher quand c’est donné</small></span>
          <span class="somme">{montantVu(d.reste, voir)}</span>
        </button>
      {:else}
        {@const f = ficheDe(d)}
        <a class="epaisse ligne-carte" href={f ? `${BASE}/don/${f.id}` : `${BASE}/annee`}>
          <span class="pastille fort" aria-hidden="true">✓</span>
          <span class="corps"><strong>{d.nom} donnée</strong><small>paie du {dateLongue(d.jour)} · toucher pour corriger</small></span>
          <span class="somme">{montantVu(donne(d), voir)}</span>
        </a>
      {/if}
    {/each}
  {:else if vue.finances.reglages}
    <p class="discret">Rien à donner pour le moment. Tu peux noter une offrande quand tu veux.</p>
  {/if}
  {#if !vue.finances.reglages}
    <a class="epaisse" href="/finances/reglages"><strong>Enregistrer ma paie dans Finances</strong><br><span class="discret">La dîme et l’offrande à donner s’afficheront ici. Tu peux déjà noter tes dons.</span></a>
  {/if}

  {#if vue.tries.enCours.length}
    <h2 class="bloc-titre">Mes engagements</h2>
    {#each vue.tries.enCours.slice(0, 2) as e (e.id)}<CarteEngagement {e} {voir} />{/each}
  {/if}

  {#if vue.dons.length}
    <h2 class="bloc-titre">Derniers dons</h2>
    <div class="filets">{#each vue.dons.slice(0, 4) as d (d.id)}<LigneDon don={d} {voir} engagement={titreDe(d.id)} />{/each}</div>
  {/if}
</Coque>
