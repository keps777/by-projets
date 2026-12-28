<script lang="ts">
  // Une retraite : ce qu'on a prévu, ou ce qu'on en garde (spec §39).
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Deroule from '../composants/Deroule.svelte';
  import Liste from '../composants/Liste.svelte';
  import Supprimer from '../composants/Supprimer.svelte';
  import { commencer, dejaNotee, minutesPriees, modifier, noterPriere, retirerPriere, retraite, retraites, supprimer } from '../depot.ts';
  import { duree, dureeTexte, enCours, etatDe, heureTexte, jourAvecAnnee, jourLong, titreDe } from '../logique.ts';

  let { id }: { id: string } = $props();
  const r = $derived(retraite(id));
  const etat = $derived(r ? etatDe(r) : null);
  const autre = $derived.by(() => { const a = enCours(retraites()); return a && a.id !== id ? a : null; });
  const notee = $derived(!!r && dejaNotee(r));
  const priees = $derived(r ? minutesPriees(r) : 0);
  const corriger = (etape: number) => `/retraites/preparer/${id}?etape=${etape}`;

  const action = $derived.by(() => {
    if (!r) return { label: 'Voir mes retraites', onclick: () => routeur.aller('/retraites', true) };
    if (etat === 'cours') return { label: 'Revenir à ma retraite', onclick: () => routeur.aller(`/retraites/vivre/${id}`) };
    if (etat === 'close') return { label: 'Corriger le bilan', onclick: () => routeur.aller(`/retraites/conclure/${id}`) };
    return { label: 'Commencer la retraite', desactive: !!autre || !r.blocs.length, onclick: () => { if (commencer(id)) routeur.aller(`/retraites/vivre/${id}`); } };
  });
  const effacer = () => { supprimer(id); routeur.retour('/retraites'); };
</script>

<Coque titre={r ? titreDe(r) : 'Retraite introuvable'} surtitre={r ? (etat === 'close' ? jourAvecAnnee(r.jour) : jourLong(r.jour)) : ''} retour="/retraites" {action}>
  {#if r}
    <p class="discret">{[`${heureTexte(r.heure)} – ${heureTexte(r.heure + duree(r.blocs))}`, dureeTexte(duree(r.blocs)), r.lieu].filter(Boolean).join(' · ')}</p>
    {#if etat === 'prevue' && autre}<p class="discret">Une retraite est déjà en cours : clôture-la d’abord.</p>{/if}

    {#if etat === 'close'}
      <h2 class="rubrique r-etiq">Ce que Dieu m’a montré</h2>
      {#if r.bilan}<p class="r-texte">{r.bilan}</p>{:else}<p class="discret">Pas encore écrit.</p>{/if}

      <h2 class="rubrique r-etiq">Mes engagements</h2>
      <Liste items={r.engagements} onchange={(l) => modifier(id, { engagements: l })} nom="Engagement" ajout="Nouvel engagement" cochable />

      {#if r.recus.length}
        <h2 class="rubrique r-etiq">Ce que j’ai reçu</h2>
        <Liste items={r.recus} onchange={(l) => modifier(id, { recus: l })} nom="Note" />
      {/if}

      <h2 class="rubrique r-etiq">Temps prié</h2>
      {#if notee && r.saisie}
        <p>{dureeTexte(r.saisie.minutes)} · noté au point PA</p>
        <Supprimer texte="Retirer ce temps du rapport" confirmer="Toucher encore pour retirer" onconfirme={() => retirerPriere(id)} />
      {:else if priees > 0}
        <div class="r-liens"><button type="button" class="lien" onclick={() => noterPriere(id, priees)}>Noter {dureeTexte(priees)} au point PA</button></div>
      {:else}
        <p class="discret">Rien de noté.</p>
      {/if}
    {:else}
      {#if r.sujets.length}
        <h2 class="rubrique r-etiq">Mes sujets de prière</h2>
        <ul class="filets">{#each r.sujets as s (s.id)}<li>{s.texte}</li>{/each}</ul>
      {/if}
    {/if}

    <h2 class="rubrique r-etiq">Programme</h2>
    <Deroule heure={r.heure} blocs={r.blocs} />

    <div class="r-bas">
      {#if etat === 'prevue'}
        <a class="lien" href={corriger(1)}>Changer le jour ou l’heure</a>
        <a class="lien" href={corriger(2)}>Changer l’intention, le lieu, les sujets</a>
        <a class="lien" href={corriger(3)}>Changer le programme</a>
        {#if r.jour <= aujourdhui()}<a class="lien" href="/retraites/conclure/{id}">Vécue sans l’application : la clôturer</a>{/if}
      {:else}
        <a class="lien" href={corriger(2)}>Changer l’intention, le lieu, les sujets</a>
      {/if}
      <Supprimer texte="Supprimer la retraite" onconfirme={effacer} />
    </div>
  {/if}
</Coque>

<style>
  ul { list-style: none; margin: 0; padding: 0; }
  li { padding: 12px 0; font-size: 17px; overflow-wrap: anywhere; }
  .r-bas .lien { min-height: 44px; display: inline-flex; align-items: center; }
</style>
