<script lang="ts">
  // Mon état : ce que j'ai moins ce que je dois.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import Bloc from '../composants/Bloc.svelte';
  import { vue } from '../etat.svelte.ts';
  import { court, dollars } from '../logique/argent.ts';
  import { dateLongue, moisCourt } from '../logique/dates.ts';
  import { historique, net, totalDettes, variationDuMois } from '../logique/etat.ts';
  import { onglets } from '../onglets.ts';

  const soldes = $derived(vue.tout.soldes);
  const s = $derived(soldes.at(-1));
  const mis = $derived(vue.objectifs.reduce((t, o) => t + o.mis, 0));
  const actuel = $derived(s ? net(s.courant, mis, s.dettes) : 0);
  const variation = $derived(variationDuMois(soldes, actuel, vue.jour));
  const mois = $derived.by(() => {
    const ce = vue.jour.slice(0, 7);
    return [...historique(soldes, 6).filter((m) => m.mois !== ce), { mois: ce, net: actuel }].slice(-6);
  });
  const max = $derived(Math.max(1, ...mois.map((m) => Math.abs(m.net))));
  const jai = $derived(s ? s.courant + mis : 0);
  const dois = $derived(s ? totalDettes(s.dettes) : 0);
  const echelle = $derived(Math.max(1, jai, dois));
  const proche = $derived(s?.dettes.filter((d) => d.avant).sort((a, b) => a.avant!.localeCompare(b.avant!))[0]);
</script>

<Coque titre={s ? dollars(actuel) : 'Où j’en suis'} surtitre="Mon état" retour="/finances/parcours" onglets={onglets('parcours')}
  action={{ label: 'Mettre à jour mes soldes', onclick: () => routeur.aller('/finances/soldes') }}>
  {#if !s}
    <p class="vide">Écris ton solde et tes dettes : l’application ajoute ce que tu as mis de côté. Aucun numéro de compte, seulement des montants.</p>
  {:else}
    <p class="vide">{variation === null ? `Relevé du ${dateLongue(s.jour)}` : `${variation >= 0 ? '+ ' : '− '}${dollars(Math.abs(variation))} depuis le mois dernier`}</p>
    <svg class="dessin" viewBox="0 0 392 224" role="img" aria-label={`Valeur nette par mois : ${mois.map((m) => `${moisCourt(m.mois)} ${dollars(m.net)}`).join(', ')}`}>
      {#each mois as m, i (m.mois)}
        {@const h = Math.max(6, (Math.abs(m.net) / max) * 170)}
        <Bloc x={10 + i * 64} y={198 - h} w={40} {h} p={15} ton={m.net < 0 ? 'vide' : i === mois.length - 1 ? 'clair' : 'sombre'} />
        <text class="serif-titre" x={34 + i * 64} y={182 - h} font-size="13" text-anchor="middle" fill="var(--encre)">{court(m.net)}</text>
        <text x={30 + i * 64} y="220" font-size="12" text-anchor="middle" fill="var(--gris)">{moisCourt(m.mois)}</text>
      {/each}
    </svg>
    <div class="carte">
      <span class="ligne"><span class="grand"><b>J’ai</b></span><span class="somme">{dollars(jai)}</span></span>
      <span class="jauge"><i style:width="{(jai / echelle) * 100}%"></i></span>
      <span class="petit">Courant {dollars(s.courant)} · Objectifs {dollars(mis)}</span>
    </div>
    <div class="carte">
      <span class="ligne"><span class="grand"><b>Je dois</b></span><span class="somme">{dollars(dois)}</span></span>
      <span class="jauge"><i style:width="{(dois / echelle) * 100}%"></i></span>
      <span class="petit">{s.dettes.length ? s.dettes.map((d) => `${d.nom} ${dollars(d.cents)}`).join(' · ') : 'Aucune dette notée'}</span>
    </div>
    {#if proche}
      <div class="carte ligne"><span class="grand"><b>{proche.nom}</b><span class="petit">À payer avant le {dateLongue(proche.avant!)}</span></span><span class="somme">{dollars(proche.cents)}</span></div>
    {/if}
  {/if}
</Coque>
