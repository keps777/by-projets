<script lang="ts">
  // Mon année de prière à plusieurs.
  import Coque from '../../commun/Coque.svelte';
  import Annee from '../composants/Annee.svelte';
  import Croix from '../composants/Croix.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { noterTemps, personnes, retirerSeance, seances, sujets } from '../magasin.svelte.ts';
  import { annee, exaucement, exauces, semaineDe, serie } from '../cahier.ts';
  import { jourBref, heureLue } from '../projets.ts';
  import { liste, pluriel } from '../logique.ts';
  import { duree } from '../../priere/logique.ts';
  import { onglets } from '../onglets.ts';

  const jour = $derived(aujourdhui());
  const an = $derived(jour.slice(0, 4));
  const temps = $derived(seances().sort((a, b) => b.jour.localeCompare(a.jour) || b.debut - a.debut));
  const repondus = $derived(exauces(sujets()));
  const cetteAnnee = $derived(repondus.filter((s) => s.exauce!.startsWith(an)));
  const semaines = $derived(annee(temps, an));
  const jours = $derived(new Set(temps.map((s) => s.jour)));
  const joursAn = $derived([...jours].filter((j) => j.startsWith(an)).length);
  const portes = $derived(sujets().filter((s) => s.prie.some((j) => j.startsWith(an))).length);
  const total = $derived(temps.filter((s) => s.jour.startsWith(an)).reduce((t, s) => t + s.secondes, 0));
  const nom = (id: string) => personnes().find((p) => p.id === id)?.nom;
  let vue = $state<'exaucees' | 'jours'>('exaucees');
  let tout = $state(false);
</script>

<Coque titre="Ton année de prière" surtitre={an} action={{ label: 'Relire mes réponses', onclick: () => routeur.aller('/ensemble/cahier?filtre=reponses') }} onglets={onglets('parcours')}>
  <Annee {semaines} courante={semaineDe(jour)} exauces={cetteAnnee.map((s) => semaineDe(s.exauce!))} {vue}
    nombre={vue === 'exaucees' ? cetteAnnee.length : joursAn}
    unite={vue === 'exaucees' ? `prière${cetteAnnee.length > 1 ? 's' : ''} exaucée${cetteAnnee.length > 1 ? 's' : ''}` : `jour${joursAn > 1 ? 's' : ''} de prière`} />
  <div class="puces vues">
    <button type="button" class="puce" aria-pressed={vue === 'exaucees'} onclick={() => (vue = 'exaucees')}>Exaucées</button>
    <button type="button" class="puce" aria-pressed={vue === 'jours'} onclick={() => (vue = 'jours')}>Jours priés</button>
  </div>
  <div class="carte chiffres">
    <span><b>{portes}</b>sujet{portes > 1 ? 's' : ''} porté{portes > 1 ? 's' : ''}</span>
    <span><b>{personnes().length}</b>personne{personnes().length > 1 ? 's' : ''}</span>
    <span><b>{serie(jours, jour)} j</b>de suite</span>
  </div>

  <div class="pile haut">
    {#each repondus.slice(0, tout ? undefined : 1) as s (s.id)}
      {@const x = exaucement(s, temps)}
      <a class="carte rangee" href="/ensemble/exauce/{s.id}">
        <span class="pastille" aria-hidden="true">✓</span>
        <span class="corps"><strong>{s.texte}</strong><span class="petit">Exaucé après {pluriel(x.jours, 'jour')}</span></span>
        <span class="droite">{jourBref(s.exauce!)}</span>
      </a>
    {/each}
    {#if repondus.length > 1}<button type="button" class="lien plus" onclick={() => (tout = !tout)}>{tout ? 'Voir moins' : `Les ${repondus.length} exaucements`}</button>{/if}
  </div>

  {#if temps.length}
    <h2 class="rubrique section">Nos temps · {duree(total)} en {an}</h2>
    <div class="pile">
      {#each temps.slice(0, 30) as s (s.id)}
        {@const avec = s.avec.flatMap((id) => nom(id) ?? [])}
        <div class="carte rangee">
          <span class="corps"><strong>{duree(s.secondes)}{avec.length ? ` avec ${liste(avec)}` : ' ensemble'}</strong><span class="petit">{jourBref(s.jour)} · {heureLue(s.debut)}{s.saisie ? '' : ' · pas au rapport'}</span></span>
          {#if !s.saisie}<button type="button" class="lien" onclick={() => noterTemps(s)}>Noter</button>{/if}
          <Croix label="Retirer ce temps" faire={() => retirerSeance(s)} />
        </div>
      {/each}
    </div>
  {/if}
</Coque>

<style>
  .vues { justify-content: center; flex: none; margin: 2px 0 12px; }
  .chiffres { display: flex; text-align: center; }
  .chiffres span { flex: 1; font-size: 12px; color: var(--gris); }
  .chiffres b { display: block; font-family: var(--serif); font-weight: 500; font-size: 28px; color: var(--encre); }
  .haut { margin-top: 10px; }
  .plus { align-self: center; min-height: 36px; font-size: 14px; }
  h2 { font-family: var(--sans); font-size: 11px; font-weight: 600; letter-spacing: 0.09em; }
</style>
