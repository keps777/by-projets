<script lang="ts">
  // 8. Le cahier : ce que Dieu a répondu, et les conversations.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Icone from '../composants/Icone.svelte';
  import Rang from '../composants/Rang.svelte';
  import Vide from '../composants/Vide.svelte';
  import FormNote from '../composants/FormNote.svelte';
  import FormExauce from '../composants/FormExauce.svelte';
  import { quand, jourCourt, moisCourt } from '../formats.ts';
  import { MOTS, type Entree, type Exauce } from '../modele.ts';
  import { entrees, exauces, proches } from '../magasin.ts';
  import { onglets } from '../onglets.ts';

  const jour = $derived(aujourdhui());
  const noms = $derived(Object.fromEntries(proches().map((p) => [p.id, p.nom])));
  const reponses = $derived(exauces());
  const notes = $derived(entrees());
  let montre = $state('');
  const devant = $derived(reponses.find((e) => e.id === montre) ?? reponses[0]);
  const derriere = $derived(reponses.filter((e) => e.id !== devant?.id).slice(0, 2).reverse());
  let note = $state<Entree | null>(null);
  let exauce = $state<Exauce | 'nouveau' | null>(null);
</script>

<Coque titre="Dieu a répondu" surtitre="{reponses.length} prière{reponses.length > 1 ? 's' : ''} exaucée{reponses.length > 1 ? 's' : ''}" onglets={onglets('cahier')}
  action={{ label: 'Écrire', onclick: () => routeur.aller('/winning-famille/noter') }} secondaire={{ label: 'Exaucée', onclick: () => (exauce = 'nouveau') }}>
  {#if devant}
    <div class="piles">
      {#each derriere as e (e.id)}<button type="button" class="dos" onclick={() => (montre = e.id)}><b>{noms[e.proche] ?? 'Les miens'}</b><span>{jourCourt(e.jour)}</span></button>{/each}
      <button type="button" class="reponse" onclick={() => (exauce = devant)}>
        <span class="rubrique">{noms[devant.proche] ?? 'Les miens'} · {jourCourt(devant.jour)}</span>
        <span class="tampon"><Icone nom="coche" taille={26} trait={2.4} />Exaucée</span>
        <span class="texte">{devant.texte}</span>
        <span class="pied">{#if devant.depuis}<span>Priée depuis {moisCourt(devant.depuis)} {devant.depuis.slice(0, 4)}</span>{/if}<span>{reponses.indexOf(devant) + 1} sur {reponses.length}</span></span>
      </button>
    </div>
  {:else}
    <Vide titre="Les réponses viendront" texte="Quand Dieu répond pour l’un des tiens, touche « Exaucée » et garde-le ici." />
  {/if}
  <p class="rubrique titre">Conversations</p>
  <div class="pile">
    {#each notes as n (n.id)}
      <Rang icone={MOTS.find((m) => m.id === n.mot)?.icone ?? 'crayon'} titre={noms[n.proche] ?? 'Un proche'} sous={n.texte} droite={quand(n.jour, jour)} onclick={() => (note = n)} />
    {:else}
      <p class="discret">Après un appel ou un repas, écris ici ce que tu veux garder.</p>
    {/each}
  </div>
  <FormNote entree={note} onfermer={() => (note = null)} />
  <FormExauce {exauce} onfermer={() => (exauce = null)} />
</Coque>

<style>
  .piles { display: flex; flex-direction: column; align-items: stretch; }
  .dos { display: flex; justify-content: space-between; margin: 0 16px -10px; padding: 12px 18px 20px; border-radius: 14px; border: 1px solid var(--trait); background: var(--carte-papier); font-size: 13px; text-align: left; }
  .dos:first-child:nth-last-child(3) { margin: 0 30px -10px; }
  .dos span { color: var(--gris); }
  .reponse { position: relative; display: flex; flex-direction: column; gap: 14px; padding: 20px 24px 16px; border-radius: 16px; border: 1px solid var(--trait); background: #f7f7f5; text-align: left; }
  .piles .reponse { color: #111112; }
  .reponse .rubrique { color: #5c5c61; }
  .tampon { position: absolute; top: 18px; right: 18px; width: 76px; height: 76px; border-radius: 38px; border: 2px solid #111112; outline: 1px dotted #111112; outline-offset: -7px; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; transform: rotate(-9deg); }
  .texte { font-family: var(--serif); font-size: 28px; line-height: 1.25; padding-right: 70px; min-height: 90px; overflow-wrap: anywhere; }
  .pied { display: flex; justify-content: space-between; border-top: 1px dashed #d6d6d0; padding-top: 12px; font-size: 13px; color: #5c5c61; }
  .pied span:last-child { margin-left: auto; }
  .titre { margin: 22px 0 0; }
</style>
