<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import Dessin from '../composants/Dessin.svelte';
  import VoletListe from '../composants/VoletListe.svelte';
  import Introuvable from './Introuvable.svelte';
  import { prets } from '../logique.ts';
  import { GENRES, MOI, type Article } from '../modele.ts';
  import { action, changer, membres } from '../depot.ts';
  import { onglets } from '../onglets.ts';

  let { id }: { id: string } = $props();
  const a = $derived(action(id));
  let modifier = $state(false);
  const prochain = $derived(a?.liste.find((x) => !x.fait) ?? null);
  const noms = $derived(new Map(membres().map((m) => [m.id, m.prenom])));

  const basculer = (article: string) => changer(id, (x) => ({ ...x, liste: x.liste.map((l) => (l.id === article ? { ...l, fait: !l.fait } : l)) }));
  function icone(x: Article): string {
    if (x.permission) return 'medaille';
    const t = x.texte.toLowerCase();
    const regles: [RegExp, string][] = [[/équipe|réponse/, 'personnes'], [/carte|tract|invitation/, 'carte'], [/lieu|salle/, 'lieu'], [/trajet|transport/, 'bus'], [/accueil|thé|thermos|boisson|café|collation/, 'tasse'], [/image|film|vidéo|son|projecteur|contenu/, 'film'], [/matériel|table|sac/, 'sac']];
    return regles.find(([r]) => r.test(t))?.[1] ?? 'coche';
  }
  function detail(x: Article): string {
    const qui = x.qui === MOI ? 'Toi' : x.qui ? noms.get(x.qui) : '';
    const equipe = /^équipe$/i.test(x.texte) && a ? `${a.equipe.length + 1} dans l’équipe` : '';
    return [equipe || x.note, qui && `Avec ${qui}`].filter(Boolean).join(' · ');
  }
</script>

{#if !a}<Introuvable />
{:else}
  <Coque titre="Prêts à partir ?" surtitre="Préparer · {prets(a)} sur {a.liste.length}" retour="/actions/action/{id}" onglets={onglets('projets')}
    action={prochain ? { label: `« ${prochain.texte} » : c’est prêt`, onclick: () => basculer(prochain.id) } : { label: 'Tout est prêt', onclick: () => routeur.retour(`/actions/action/${id}`) }}>
    <ul class="grille">
      {#each a.liste as x (x.id)}
        <li>
          <button type="button" class="case" class:fait={x.fait} aria-pressed={x.fait} onclick={() => basculer(x.id)}>
            <span class="haut"><Dessin nom={icone(x)} taille={38} trait={1.5} /><span class="marque" class:suivant={x === prochain}>{#if x.fait}<Dessin nom="coche" taille={15} trait={3} />{/if}</span></span>
            <span><b>{x.texte}</b><small>{detail(x)}</small></span>
          </button>
        </li>
      {/each}
    </ul>
    <p class="rappel"><Dessin nom="medaille" taille={18} /><span>{GENRES[a.genre].rappel}</span></p>
    <button type="button" class="lien" onclick={() => (modifier = true)}>Modifier la liste</button>
  </Coque>
  <VoletListe {a} ouvert={modifier} onfermer={() => (modifier = false)} />
{/if}

<style>
  .grille { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; list-style: none; margin: 0; padding: 0; }
  li { display: flex; }
  .case { flex: 1; min-width: 0; min-height: 156px; display: flex; flex-direction: column; justify-content: space-between; gap: 12px; padding: 16px; border: 2px dashed var(--gris); border-radius: 18px; background: none; color: var(--encre); text-align: left; }
  .case.fait { border: 2px solid var(--encre); background: var(--encre); color: var(--papier); }
  .haut { display: flex; justify-content: space-between; align-items: flex-start; }
  .marque { box-sizing: border-box; width: 26px; height: 26px; border-radius: 13px; border: 2px solid var(--gris); display: flex; align-items: center; justify-content: center; }
  .fait .marque { background: var(--papier); border-color: var(--papier); color: var(--encre); }
  .marque.suivant::after { content: ''; width: 12px; height: 12px; border-radius: 6px; background: var(--rouge); }
  b { display: block; font-family: var(--serif); font-weight: 500; font-size: 21px; overflow-wrap: anywhere; }
  small { display: block; font-size: 13px; opacity: 0.75; overflow-wrap: anywhere; }
  .rappel { display: flex; align-items: center; gap: 12px; margin: 18px 0 4px; font-size: 14px; color: var(--gris); }
</style>
