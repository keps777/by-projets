<script lang="ts">
  // Le chemin d'une action : cinq pas de bas en haut (spec §33).
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Dessin from '../composants/Dessin.svelte';
  import Pastilles from '../composants/Pastilles.svelte';
  import VoletAction from '../composants/VoletAction.svelte';
  import VoletsPas from '../composants/VoletsPas.svelte';
  import Introuvable from './Introuvable.svelte';
  import { PAS, enDirect, equipe, heure, pasCourant, pasFaits, prets, quandEstCe, terminee } from '../logique.ts';
  import { action, membres } from '../depot.ts';
  import { onglets } from '../onglets.ts';

  let { id }: { id: string } = $props();
  const a = $derived(action(id));
  const base = $derived(`/actions/action/${id}`);
  let corriger = $state(false);
  const volet = $derived(routeur.params.get('volet'));
  const ouvrir = (v: string | null) => routeur.definir('volet', v);

  // Du bas (Prier) vers le haut (Suivre), dans un dessin de 392 × 500.
  const NOEUDS = [[84, 448], [300, 355], [92, 260], [300, 170], [92, 68]];
  const LIENS = ['M84 448C84 396 300 410 300 355', 'M300 355C300 300 92 318 92 260', 'M92 260C92 208 300 226 300 170', 'M300 170C300 112 92 124 92 68'];
  const ICONES = ['flamme', 'sac', 'lettre', 'voix', 'fleche'];

  const faits = $derived(a ? pasFaits(a) : []);
  const ici = $derived(a ? pasCourant(a) : 0);
  const sous = $derived(a ? [
    a.priere ? (a.priere === aujourdhui() ? 'Fait aujourd’hui' : 'Fait') : 'Demander des ouvriers',
    `${prets(a)} sur ${a.liste.length}`,
    a.invites ? `${a.invites} ami${a.invites > 1 ? 's' : ''}` : faits[2] ? 'Fait' : 'Un à un',
    terminee(a) ? `${a.direct.conversations} conversation${a.direct.conversations > 1 ? 's' : ''}` : enDirect(a) ? 'En direct' : `${quandEstCe(a.jour, aujourdhui()).split(' · ')[0]}, ${heure(a.debut)}`,
    a.suivi ? 'Fait' : a.rapport ? 'Sous 3 jours' : terminee(a) ? 'Rapport à écrire' : 'Sous 3 jours'
  ] : []);

  function toucher(i: number) {
    if (i === 0) ouvrir('prier');
    else if (i === 1) routeur.aller(`${base}/preparer`);
    else if (i === 2) ouvrir('inviter');
    else if (i === 3) routeur.aller(terminee(a!) ? `${base}/rapport` : `${base}/direct`);
    else if (!a!.rapport && !terminee(a!) && a!.jour > aujourdhui()) dire('La sortie n’a pas encore eu lieu');
    else if (!a!.rapport) routeur.aller(`${base}/rapport`);
    else ouvrir('suivre');
  }

  const bouton = $derived.by(() => {
    if (!a) return null;
    const libelles = ['Prier', 'Continuer à préparer', 'Inviter', enDirect(a) ? 'Reprendre le direct' : 'Commencer la sortie', a.rapport ? 'Suivre' : 'Écrire le rapport'];
    return ici >= 5 ? { label: 'Revoir le rapport', onclick: () => routeur.aller(`${base}/rapport`) } : { label: libelles[ici], onclick: () => toucher(ici) };
  });
  const passee = $derived(!!a && !terminee(a) && !enDirect(a) && a.jour < aujourdhui());
</script>

{#if !a}<Introuvable />
{:else}
  <Coque titre={a.nom} surtitre="{quandEstCe(a.jour, aujourdhui()).split(' · ')[0]} · {heure(a.debut)}" retour="/actions" action={bouton}
    secondaire={passee ? { label: 'Écrire le rapport', onclick: () => routeur.aller(`${base}/rapport`) } : null} onglets={onglets('projets')}>
    <div class="chemin">
      <svg viewBox="0 0 392 500" aria-hidden="true">
        <path class="eau" d="M0 165C80 130 130 195 210 165S330 120 392 148V215C320 195 280 240 190 232S70 200 0 232ZM0 365C90 330 150 395 250 372S350 350 392 362V425C310 410 250 450 160 432S60 410 0 432Z" />
        {#each LIENS as d, i (d)}<path {d} class="lien" class:fait={faits[i]} />{/each}
        <path class="arbres" d="M350 92c-9 3-9 20 0 20s9-17 0-20zm0 20v14M369 106c-7 2-7 16 0 16s7-14 0-16zm0 16v12M44 272c-7 2-7 16 0 16s7-14 0-16zm0 16v12M355 436c-9 3-9 20 0 20s9-17 0-20zm0 20v14M180 215c-7 2-7 16 0 16s7-14 0-16zm0 16v12M256 26h8m-4-4v8M326 62h8m-4-4v8M296 108h8m-4-4v8M372 30h8m-4-4v8" />
      </svg>
      {#each NOEUDS as [x, y], i (i)}
        <button type="button" class="pas" class:droite={x > 196} class:fait={faits[i]} class:ici={i === ici} style="left: {(x / 392) * 100}%; top: {(y / 500) * 100}%"
          aria-current={i === ici ? 'step' : undefined} onclick={() => toucher(i)}>
          <span class="noeud"><Dessin nom={ICONES[i]} taille={24} /></span>
          <span class="texte"><b>{PAS[i]}</b><small>{sous[i]}</small></span>
        </button>
      {/each}
    </div>
    <div class="pile">
      <a class="carte-bloc rangee" href="{base}/equipe">
        <Pastilles gens={equipe(a, membres())} />
        <span class="grandit"><span class="titre-rang" style="display:block">{equipe(a, membres()).length} en équipe</span><span class="petit">Qui fait quoi</span></span>
        <span class="petit">›</span>
      </a>
      <div class="rangee">
        <span class="grandit petit">{[a.lieu, a.rdv && `Rendez-vous : ${a.rdv}`, a.objectif].filter(Boolean).join(' · ')}</span>
        <button type="button" class="lien" onclick={() => (corriger = true)}>Modifier</button>
      </div>
    </div>
  </Coque>
  <VoletAction ouvert={corriger} {a} onfermer={() => (corriger = false)} />
  <VoletsPas {a} {volet} onfermer={() => ouvrir(null)} />
{/if}

<style>
  .chemin { position: relative; margin-bottom: 14px; }
  svg { display: block; width: 100%; }
  .eau { fill: var(--carte-papier); }
  .lien { fill: none; stroke: var(--gris); stroke-width: 3; stroke-linecap: round; stroke-dasharray: 0.1 10; }
  .lien.fait { stroke: var(--encre); stroke-dasharray: none; }
  .arbres { fill: none; stroke: var(--gris); stroke-width: 1.2; }
  .pas { position: absolute; width: max-content; transform: translate(-32px, -50%); display: flex; align-items: center; gap: 12px; background: none; border: 0; padding: 0; text-align: left; color: var(--gris); }
  .pas.droite { flex-direction: row-reverse; text-align: right; transform: translate(calc(-100% + 32px), -50%); }
  .noeud { flex: none; box-sizing: border-box; width: 64px; height: 64px; border-radius: 32px; border: 1.6px solid var(--gris); background: var(--papier); display: flex; align-items: center; justify-content: center; color: var(--encre); }
  .texte { max-width: 150px; }
  .texte b { display: block; font-family: var(--serif); font-weight: 500; font-size: 24px; }
  .texte small { display: block; font-size: 13px; color: var(--gris); }
  .fait, .ici { color: var(--encre); }
  .fait .noeud, .ici .noeud { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .ici .noeud { box-shadow: 0 0 0 7px var(--papier), 0 0 0 9px var(--rouge); }
</style>
