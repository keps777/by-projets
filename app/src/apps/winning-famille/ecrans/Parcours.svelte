<script lang="ts">
  // 10. L'année avec eux.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Jardin from '../dessins/Jardin.svelte';
  import Rang from '../composants/Rang.svelte';
  import Verset from '../composants/Verset.svelte';
  import { annee, aVenir } from '../logique.ts';
  import { VERSETS } from '../modele.ts';
  import { dates, entrees, exauces, gestes } from '../magasin.ts';
  import { onglets } from '../onglets.ts';

  const jour = $derived(aujourdhui());
  const an = $derived(jour.slice(0, 4));
  const mois = $derived(annee(an, gestes(), exauces()));
  const total = $derived([
    [mois.reduce((s, m) => s + m.gestes, 0), 'gestes'],
    [entrees().filter((e) => e.jour.startsWith(an)).length, 'conversations'],
    [mois.reduce((s, m) => s + m.exauces, 0), 'exaucées']
  ] as const);
  const prochain = $derived(aVenir(dates(), jour)[0]);
</script>

<Coque titre="Ton année avec eux" surtitre={an} onglets={onglets('parcours')} action={{ label: 'Rendre grâce', onclick: () => routeur.aller('/winning-famille/cahier') }}>
  <Jardin {mois} courant={Number(jour.slice(5, 7)) - 1} />
  <dl class="carte">
    {#each total as [n, nom] (nom)}<div><dt>{nom}</dt><dd>{n}</dd></div>{/each}
  </dl>
  <Verset v={VERSETS.parcours} />
  <Rang icone="maison" titre="Les dates qui viennent" sous={prochain ? `${prochain.date.titre} ${prochain.dans === 0 ? 'aujourd’hui' : `dans ${prochain.dans} jour${prochain.dans > 1 ? 's' : ''}`}` : 'Anniversaires, fêtes'} href="/winning-famille/dates" />
</Coque>

<style>
  dl { display: grid; grid-template-columns: repeat(3, 1fr); margin: 8px 0 0; padding: 14px 6px; text-align: center; }
  div { display: flex; flex-direction: column-reverse; }
  dt { font-size: 13px; color: var(--gris); }
  dd { margin: 0; font-family: var(--serif); font-size: 36px; line-height: 1.1; }
</style>
