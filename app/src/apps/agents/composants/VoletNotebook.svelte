<script lang="ts">
  // Préparer le podcast audio à deux voix dans NotebookLM : tout est prêt à copier, Luther fait les gestes là-bas (spec §44).
  // NotebookLM n'offre pas d'accès automatique pour un compte gratuit : rien ne s'y envoie depuis l'application.
  import Volet from '../../../ui/Volet.svelte';
  import { regler } from '../depot.ts';
  import { estAdresse, sourcesNotebook } from '../logique.ts';
  import type { Agent, Edition } from '../modele.ts';
  import Copier from './Copier.svelte';

  let { agent, edition, texte, onfermer, onepisode }: {
    agent: Agent; edition: Edition | null;
    /** Le texte à coller comme source (la veille, ou le message d’Appius). */ texte: string;
    onfermer: () => void; onepisode: () => void;
  } = $props();
  const NOTEBOOKLM = 'https://notebooklm.google.com/';
  const liens = $derived(sourcesNotebook(agent, edition));
  let adresse = $state((() => agent.notebook)());
  const garde = $derived(estAdresse(agent.notebook));
  function garder() { if (estAdresse(adresse)) regler(agent.id, { notebook: adresse.trim() }); }
</script>

<Volet ouvert {onfermer} label="Préparer le podcast">
  <div class="forme">
    <h2>Le podcast de {agent.nom}</h2>
    <div class="etape"><b>1</b><div>
      {#if garde}
        <p>Ouvre le notebook de {agent.nom} et retire les sources de la fois d’avant.</p>
        <a class="contour" href={agent.notebook} target="_blank" rel="noopener">Ouvrir son notebook</a>
      {:else}
        <p>Ouvre NotebookLM avec ton compte Google et crée un notebook « {agent.nom} · {agent.theme} ». Colle ensuite son adresse ici pour le retrouver.</p>
        <a class="contour" href={NOTEBOOKLM} target="_blank" rel="noopener">Ouvrir NotebookLM</a>
        <input class="champ" type="url" inputmode="url" aria-label="Adresse du notebook" placeholder="https://notebooklm.google.com/notebook/…" bind:value={adresse} onchange={garder} autocomplete="off" />
      {/if}
    </div></div>
    {#if liens.length}
      <div class="etape"><b>2</b><div>
        <p>Ajoute les sources : « Site web » ou « YouTube », colle les liens (un par ligne).</p>
        <Copier texte={liens.join('\n')} label={liens.length === 1 ? 'Copier le lien' : `Copier les ${liens.length} liens`} fait="Liens copiés" />
      </div></div>
    {/if}
    <div class="etape"><b>{liens.length ? 3 : 2}</b><div>
      <p>Ajoute la {agent.genre === 'rappels' ? 'reprise du jour' : 'veille'} : « Texte copié », colle-la.</p>
      <Copier texte={texte} label={agent.genre === 'rappels' ? 'Copier ce que dit Appius' : 'Copier la veille'} fait="Texte copié" />
      {#if !texte.trim()}<p class="rappel">Colle d’abord une veille dans la zone de {agent.nom}.</p>{/if}
    </div></div>
    <div class="etape"><b>{liens.length ? 4 : 3}</b><div>
      <p>Studio, « Résumé audio » (Audio Overview), le crayon pour personnaliser : format Discussion approfondie, langue français, colle la consigne dans « Que doivent aborder les animateurs ? », puis Générer.</p>
      <Copier texte={agent.consigne} label="Copier la consigne" fait="Consigne copiée" />
    </div></div>
    <div class="etape"><b>{liens.length ? 5 : 4}</b><div>
      <p>Quand le podcast est prêt (souvent quelques minutes), télécharge-le (⋮, Télécharger), puis range-le ici.</p>
      <button type="button" class="valider" onclick={onepisode}>Ajouter l’épisode</button>
    </div></div>
    <p class="rappel">Le compte NotebookLM est le tien : c’est toi qui le crées et qui génères le podcast. L’application prépare tout le reste.</p>
  </div>
</Volet>
