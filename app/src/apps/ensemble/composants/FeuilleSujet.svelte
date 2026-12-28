<script lang="ts">
  // Un sujet porté ensemble : quoi, le point précis, pour qui, une échéance.
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import Supprimer from './Supprimer.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { ajouterPersonne, ajouterSujet, ecrireSujet, personnes, retirerSujet, sujets } from '../magasin.svelte.ts';

  /** `id` : « nouveau », un sujet, ou null (fermée). `pour` : la personne proposée d'avance. */
  let { id, pour = '', fermer }: { id: string | null; pour?: string; fermer: () => void } = $props();
  let texte = $state(''), detail = $state(''), qui = $state<string[]>([]), echeance = $state(''), autre = $state('');
  const gens = $derived(personnes());
  const existant = $derived(sujets().find((x) => x.id === id));

  $effect(() => {
    const cible = id;
    if (!cible) return;
    untrack(() => {
      const s = sujets().find((x) => x.id === cible);
      texte = s?.texte ?? ''; detail = s?.detail ?? ''; qui = s ? [...s.pour] : pour ? [pour] : []; echeance = s?.echeance ?? ''; autre = '';
    });
  });

  const basculer = (p: string) => { qui = qui.includes(p) ? qui.filter((x) => x !== p) : [...qui, p]; };

  function garder() {
    const nouveau = autre.trim() ? ajouterPersonne(autre) : null;
    const champs = { texte: texte.trim(), detail: detail.trim() || undefined, pour: nouveau ? [...qui, nouveau.id] : [...qui], echeance: echeance || undefined };
    const s = sujets().find((x) => x.id === id);
    if (s) { ecrireSujet({ ...s, ...champs }); return s.id; }
    return ajouterSujet(champs.texte, champs)?.id ?? '';
  }
  function valider(e: Event) { e.preventDefault(); if (texte.trim()) { garder(); fermer(); } }
  function repondu() {
    if (!texte.trim()) return;
    const sid = garder();
    const s = sujets().find((x) => x.id === sid);
    if (!s) return;
    ecrireSujet({ ...s, exauce: s.exauce ?? aujourdhui() });
    fermer();
    routeur.aller(`/ensemble/exauce/${sid}`);
  }
</script>

<Volet ouvert={!!id} onfermer={fermer} label={id === 'nouveau' ? 'Nouveau sujet' : 'Modifier le sujet'}>
  <form class="forme" onsubmit={valider}>
    <h2 class="serif-titre">{id === 'nouveau' ? 'Nouveau sujet' : 'Le sujet'}</h2>
    <input class="ligne-ecrite" aria-label="Le sujet" placeholder="Ce qu’on demande…" maxlength="90" bind:value={texte} />
    <input class="champ" aria-label="Le point précis" placeholder="Le point précis (facultatif)" maxlength="90" bind:value={detail} />
    <span class="petit">Pour qui ?</span>
    {#if gens.length}<div class="puces">{#each gens as p (p.id)}<button type="button" class="puce" aria-pressed={qui.includes(p.id)} onclick={() => basculer(p.id)}>{p.nom}</button>{/each}</div>{/if}
    <input class="champ" aria-label="Une autre personne" placeholder="Un autre prénom (facultatif)" maxlength="40" bind:value={autre} />
    <label>Une échéance (facultatif)<input class="champ" type="date" bind:value={echeance} /></label>
    <span class="petit">N’écris rien de délicat : un mot suffit.</span>
    <button type="submit" class="noir" disabled={!texte.trim()}>{id === 'nouveau' ? 'Porter ce sujet' : 'Enregistrer'}</button>
    {#if existant && !existant.exauce}<button type="button" class="second" onclick={repondu}>Il a répondu</button>{/if}
    {#if existant?.exauce}<a class="lien" href="/ensemble/exauce/{existant.id}" onclick={fermer}>Voir l’exaucement</a>{/if}
    {#if existant}<Supprimer label="Supprimer ce sujet" faire={() => { retirerSujet(existant.id); fermer(); }} />{/if}
  </form>
</Volet>
