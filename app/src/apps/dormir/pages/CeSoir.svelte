<script lang="ts">
  // Ce soir (spec §50) : l'heure du coucher, les gestes du soir, la dernière nuit ; puis « Bonne nuit ».
  import Coque from '../../commun/Coque.svelte';
  import Signe from '../../commun/Signe.svelte';
  import Semaine from '../composants/Semaine.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { annulerCoucher, auLit, cocher, coucher, faits, lever, nuits, reglages, soir } from '../depot.svelte.ts';
  import { coucherVise, duree, heure, heureDe, journees, jourDe, soiree } from '../logique.ts';
  import { onglets } from '../onglets.ts';

  let maintenant = $state(new Date());
  $effect(() => {
    const t = setInterval(() => (maintenant = new Date()), 15_000);
    return () => clearInterval(t);
  });

  const r = $derived(reglages());
  const js = $derived(journees(nuits()));
  const lit = $derived(auLit());
  const vise = $derived(coucherVise(r));
  const s = $derived(soiree(maintenant.getHours() * 60 + maintenant.getMinutes(), vise));
  const jourSoir = $derived(soir(maintenant));
  const coches = $derived(faits(jourSoir));
  const derniere = $derived(js[0]);
  const aujourdhui = $derived(jourDe(maintenant.toISOString()));
  const enLettres = $derived(new Intl.DateTimeFormat('fr-CA', { weekday: 'long', day: 'numeric', month: 'long' }).format(maintenant).replace(/ 1 /, ' 1er '));
  const depuis = $derived(lit ? Math.max(0, Math.floor((maintenant.getTime() - Date.parse(lit)) / 60_000)) : 0);
  let avis = $state('');

  function allerDormir() { avis = ''; maintenant = new Date(); coucher(maintenant); }
  function debout() {
    const res = lever();
    if (res.issue === 'trop-longue') routeur.aller(`/dormir/nuit?oubli=${encodeURIComponent(res.coucher!)}`);
    else if (res.issue === 'trop-courte') avis = 'Moins de 20 minutes : rien n’est noté.';
    else if (res.issue === 'notee') routeur.aller(`/dormir/nuit?c=${encodeURIComponent(res.coucher!)}&matin=1`);
  }
</script>

{#if lit}
  <Coque titre="Bonne nuit." surtitre="Au lit depuis {duree(depuis)}" relief
    secondaire={{ label: 'Annuler', onclick: annulerCoucher }} action={{ label: 'Je suis levé', onclick: debout }}>
    <blockquote class="ecriture">Je me couche et je m’endors en paix, Car toi seul, ô Eternel&nbsp;! tu me donnes la sécurité dans ma demeure.
      <cite>Psaume 4:8</cite></blockquote>
    <div class="epaisse">
      <p class="rubrique">Lever visé</p>
      <p class="grand">{heure(r.lever)}</p>
      <p class="discret">Couché à {heure(heureDe(lit))}. L’app ne sonne pas : mets ton alarme dans Horloge.</p>
    </div>
  </Coque>
{:else}
  <Coque titre="Ce soir" surtitre={enLettres} relief onglets={onglets('soir')} action={{ label: 'Je vais dormir', onclick: allerDormir }}>
    {#if avis}<p class="discret" role="status">{avis}</p>{/if}
    <div class="epaisse">
      <p class="rubrique">Au lit à</p>
      <p class="grand">{heure(vise)}</p>
      <p class="quand" class:retard={s.retard}>{s.retard ? `En retard de ${duree(s.dans)}` : s.dans ? `Dans ${duree(s.dans)}` : 'C’est l’heure'}</p>
      <p class="discret">Lever {heure(r.lever)} · {duree(r.duree)} de sommeil</p>
    </div>

    {#if r.routine.length}
      <h2>Avant de dormir</h2>
      <ul>
        {#each r.routine as g (g)}
          <li><button type="button" class="epaisse geste" aria-pressed={coches.includes(g)} onclick={() => cocher(jourSoir, g)}>
            <span class="rond">{#if coches.includes(g)}<Signe nom="oui" taille={18} />{/if}</span><span class="nom">{g}</span></button></li>
        {/each}
      </ul>
    {/if}

    {#if derniere}
      <h2>{derniere.jour === aujourdhui ? 'Cette nuit' : 'Dernière nuit notée'}</h2>
      <a class="epaisse" href="/dormir/nuits">
        <p class="moyen">{duree(derniere.duree)}</p>
        <p class="discret">Couché {heure(heureDe(derniere.principale.coucher))} · levé {heure(heureDe(derniere.principale.lever))}</p>
      </a>
      <h2>7 nuits</h2>
      <div class="epaisse"><Semaine {js} {r} fin={aujourdhui} /></div>
    {:else}
      <p class="discret">Touche « Je vais dormir » au lit, puis « Je suis levé » au réveil : tes nuits s’écrivent toutes seules.</p>
    {/if}
  </Coque>
{/if}

<style>
  .grand { margin: 2px 0; font: 500 64px/1 var(--serif); font-variant-numeric: tabular-nums; }
  .moyen { margin: 0; font: 500 34px/1.1 var(--serif); }
  .quand { margin: 6px 0; font-size: 18px; font-weight: 600; }
  .quand.retard { color: var(--rouge); }
  h2 { font-size: 22px; margin: 22px 0 12px; }
  ul { list-style: none; margin: 0; padding: 0; }
  .geste { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
  .rond { flex: none; width: 28px; height: 28px; border-radius: 50%; border: 1.5px solid var(--encre); display: flex; align-items: center; justify-content: center; }
  [aria-pressed='true'] .rond { background: var(--encre); color: var(--papier); }
  [aria-pressed='true'] .nom { color: var(--gris); }
  blockquote { margin: 0 0 22px; }
  cite { display: block; margin-top: 6px; font: 600 12px var(--sans); color: var(--gris); }
</style>
