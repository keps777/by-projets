<script lang="ts">
  // « Puis-je ? » : un simple calcul sur les chiffres saisis, jamais un conseil.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import Balance from '../composants/Balance.svelte';
  import Montant from '../composants/Montant.svelte';
  import { brouillon, vue } from '../etat.svelte.ts';
  import { auDollar, chiffres, dollars, lireMontant } from '../logique/argent.ts';
  import { puisJe, retardJours } from '../logique/budget.ts';

  let saisie = $state('');
  let env = $state<string | null>((vue.tout.enveloppes.find((e) => /libre/i.test(e.nom)) ?? vue.tout.enveloppes.at(-1))?.id ?? null);
  const b = $derived(vue.bilan);
  const cents = $derived(lireMontant(saisie) ?? 0);
  const r = $derived(puisJe(cents, env, b));
  const parPaie = $derived(vue.objectifs.reduce((t, o) => t + o.aVerser, 0));
  const retard = $derived(retardJours(r.manque, parPaie));
  const nom = $derived(b.poches.find((p) => p.id === env)?.nom ?? '');
  const titre = $derived(!cents ? 'Combien ?' : r.verdict === 'oui' ? 'Oui.' : r.verdict === 'serre' ? 'Oui, mais serré.' : 'Pas cette fois.');
  const origine = $derived(r.verdict === 'non' ? `il manque ${dollars(r.manque)}` : r.surAutres > 0 ? `${r.surEnveloppe ? nom + ' + ' : 'Autres : '}${dollars(r.surAutres)}` : nom);
</script>

<Coque {titre} surtitre="Puis-je ?" retour="/finances"
  secondaire={{ label: 'Attendre', onclick: () => routeur.retour('/finances') }}
  action={{ label: 'Noter l’achat', desactive: !cents, onclick: () => { brouillon.cents = cents; brouillon.env = env; routeur.aller('/finances/noter'); } }}>
  {#if !vue.tout.enveloppes.length}
    <p class="vide">Il faut d’abord des enveloppes pour faire le calcul.</p>
    <a class="carte ligne" href="/finances/reglages"><span class="grand"><b>Créer mes enveloppes</b></span><span aria-hidden="true">›</span></a>
  {:else}
    <Montant libelle="Montant de l’achat" bind:valeur={saisie} />
    <div class="choix" role="group" aria-label="Pris d’abord sur">
      {#each b.poches as p (p.id)}<button type="button" class="puce" aria-pressed={env === p.id} onclick={() => (env = p.id)}>{p.nom} · {chiffres(auDollar(p.reste))} $</button>{/each}
    </div>
    <Balance achat={cents} reste={Math.max(0, auDollar(b.reste))} />
    {#if cents}
      <div class="carte ligne"><span class="grand petit">Pris sur</span><span class="somme">{origine}</span></div>
      <div class="carte ligne"><span class="grand petit">Par jour</span><span class="somme">{chiffres(auDollar(r.parJourAvant))} → {dollars(auDollar(r.parJourApres))}</span></div>
      {#if vue.objectifs.length}
        <div class="carte ligne"><span class="grand petit">Objectifs</span><span class="somme">{r.manque === 0 ? 'intacts' : retard ? `≈ ${retard} j plus tard` : 'à revoir'}</span></div>
      {/if}
      {#if r.manque && retard}<p class="vide">C’est le retard si les {dollars(r.manque)} manquants sortaient de tes objectifs.</p>{/if}
    {/if}
    <p class="vide">Simple calcul sur tes chiffres, pas un conseil.</p>
  {/if}
</Coque>
