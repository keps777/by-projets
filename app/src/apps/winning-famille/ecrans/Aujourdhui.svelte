<script lang="ts">
  // 1. Le geste du jour, la maison, la semaine.
  import Coque from '../../commun/Coque.svelte';
  import { ajouterJours } from '@core/dates.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Maison from '../dessins/Maison.svelte';
  import Semaine from '../dessins/Semaine.svelte';
  import Rang from '../composants/Rang.svelte';
  import Vide from '../composants/Vide.svelte';
  import FormProche from '../composants/FormProche.svelte';
  import FormGeste from '../composants/FormGeste.svelte';
  import { fileDuJour, gesteDu, semaine, titreDu } from '../logique.ts';
  import { jourLong, quand } from '../formats.ts';
  import { gesteDe } from '../modele.ts';
  import { dates, ecrireProche, gestes, proches } from '../magasin.ts';
  import { onglets } from '../onglets.ts';

  const jour = $derived(aujourdhui());
  const file = $derived(fileDuJour(proches(), jour));
  let passes = $state<string[]>([]);
  const lui = $derived(file.find((p) => !passes.includes(p.id)) ?? file[0]);
  const geste = $derived(lui && gesteDu(lui, jour));
  const maison = $derived(lui ? [lui, ...file.filter((p) => p.id !== lui.id)] : []);
  let ajout = $state(false), prevoir = $state(false);

  function plusTard() {
    if (!lui) return;
    if (geste) ecrireProche({ ...lui, prochain: { ...geste, jour: ajouterJours(jour, 1) } });
    else passes = passes.length + 1 >= file.length ? [] : [...passes, lui.id];
  }
  const action = $derived(
    !lui ? { label: 'Ajouter un proche', onclick: () => (ajout = true) }
    : geste ? { label: gesteDe(geste.genre).bouton.replace('%', lui.nom), onclick: () => routeur.aller(`/winning-famille/noter/${lui.id}?genre=${geste.genre}`) }
    : { label: `Prier pour ${lui.nom}`, onclick: () => routeur.aller(`/winning-famille/prier/${lui.id}`) }
  );
</script>

<Coque titre={lui ? titreDu(lui, jour) : 'Les tiens d’abord'} surtitre={jourLong(jour)} {action} secondaire={lui ? { label: 'Plus tard', onclick: plusTard } : null} onglets={onglets('jour')}>
  <Maison gens={maison} />
  {#if lui}
    <Semaine cases={semaine(jour, file, gestes(), dates())} />
    <div class="pile">
      {#if geste}
        <Rang icone="goutte" titre="Prier d’abord" sous="{lui.nom}{lui.prie.includes(jour) ? ' · porté aujourd’hui' : geste.texte ? ' · ' + geste.texte : ''}" href="/winning-famille/prier/{lui.id}" />
      {:else}
        <Rang icone={lui.prochain ? gesteDe(lui.prochain.genre).icone : 'plus'} titre={lui.prochain ? gesteDe(lui.prochain.genre).titre.replace('%', lui.nom) : 'Prévoir un geste'}
          sous={lui.prochain?.jour ? 'Prévu ' + quand(lui.prochain.jour, jour) : lui.prie.includes(jour) ? lui.nom + ' · porté aujourd’hui' : lui.nom} onclick={() => (prevoir = true)} />
      {/if}
      <Rang icone="maison" titre="Ma famille" sous="{file.length} proche{file.length > 1 ? 's' : ''}" href="/winning-famille/famille" />
    </div>
  {:else}
    <Vide titre="Qui portes-tu ?" texte="Ajoute un premier proche : un prénom, ou « Maman ». Tout reste privé." />
  {/if}
  <FormProche ouvert={ajout} onfermer={() => (ajout = false)} />
  {#if lui}<FormGeste ouvert={prevoir} id={lui.id} onfermer={() => (prevoir = false)} />{/if}
</Coque>
