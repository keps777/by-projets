<script lang="ts">
  // Les sujets de prière et les personnes pour qui je prie : ajouter en deux secondes, porter, voir exaucé.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { ajouterPersonne, ajouterSujet, ecrirePersonne, ecrireSujet, personnes, retirerPersonne, retirerSujet, sujets } from '../magasin.svelte.ts';
  import { aPorter, basculerPorte, CERCLES, depuis, ouverts, type Sujet } from '../logique.ts';
  import { commencer, jourEnLettres } from '../etat.svelte.ts';
  import { onglets } from '../onglets.ts';

  let { segment = '' }: { segment?: string } = $props();
  const gens = $derived(segment === 'personnes');
  const jour = $derived(aujourdhui());

  let texte = $state('');
  let cercle = $state<string>('Famille');
  let ouvert = $state('');
  let sur = $state('');
  // Figé à l'arrivée et à chaque ajout : la liste ne saute pas sous le doigt quand on coche.
  const rangs = <T extends { id: string; porte: string[] }>(l: T[]) => aPorter(l).map((x) => x.id);
  let ordre = $state<string[]>([]);
  $effect(() => {
    const l: { id: string; porte: string[] }[] = gens ? personnes() : ouverts(sujets());
    if (l.length !== ordre.length || l.some((x) => !ordre.includes(x.id))) ordre = rangs(l);
  });
  const trier = <T extends { id: string }>(l: T[]) => [...l].sort((a, b) => ordre.indexOf(a.id) - ordre.indexOf(b.id));

  const liste = $derived(trier(ouverts(sujets())));
  const proches = $derived(trier(personnes()));
  const groupes = $derived(CERCLES.map((c) => ({ c, l: proches.filter((p) => p.cercle === c) })).filter((g) => g.l.length));

  function ajouter(e: Event) {
    e.preventDefault();
    if (gens) ajouterPersonne(texte, cercle); else ajouterSujet(texte);
    texte = '';
  }
  const deplier = (id: string) => { ouvert = ouvert === id ? '' : id; sur = ''; };
  function exaucer(s: Sujet) {
    ecrireSujet({ ...s, exauce: aujourdhui() });
    routeur.aller(`/priere/exauce/${s.id}`);
  }

  const action = $derived({ label: gens ? 'Prier pour eux' : 'Prier ces sujets', onclick: () => commencer('/priere/temps?sujets') });
</script>

<Coque titre="Porter." action={liste.length || proches.length ? action : null} onglets={onglets('sujets')}>
  <nav class="segment" aria-label="Sujets ou personnes">
    <a class="puce" href="/priere/sujets" aria-current={gens ? undefined : 'page'}>Sujets</a>
    <a class="puce" href="/priere/sujets/personnes" aria-current={gens ? 'page' : undefined}>Personnes</a>
  </nav>

  <form class="ajout" onsubmit={ajouter}>
    <input class="champ" aria-label={gens ? 'Nom de la personne' : 'Nouveau sujet de prière'} placeholder={gens ? 'Un prénom' : 'Qu’est-ce que tu demandes ?'} enterkeyhint="done" bind:value={texte} />
    <button type="submit" aria-label="Ajouter">+</button>
  </form>
  {#if gens}
    <div class="cercles" role="group" aria-label="Cercle">
      {#each CERCLES as c (c)}<button type="button" class="puce" aria-pressed={cercle === c} onclick={() => (cercle = c)}>{c}</button>{/each}
    </div>
  {/if}

  {#if !gens}
    {#if liste.length}
      <ul class="liste filets">
        {#each liste as s (s.id)}
          {@const prie = s.porte.includes(jour)}
          <li>
            <div class="ligne">
              <button type="button" class="corps" aria-expanded={ouvert === s.id} onclick={() => deplier(s.id)}>
                <span class="t">{s.texte}</span><span class="d">{depuis(s.cree, jour)}{prie ? ' · porté aujourd’hui' : ''}</span>
              </button>
              <button type="button" class="coche" aria-label={`J’ai prié : ${s.texte}`} aria-pressed={prie} onclick={() => ecrireSujet(basculerPorte(s, jour))}>{prie ? '✓' : ''}</button>
            </div>
            {#if ouvert === s.id}
              <div class="detail">
                <button type="button" class="second" onclick={() => exaucer(s)}>Dieu a répondu</button>
                <label>Le sujet<textarea class="champ" rows="2" value={s.texte} onchange={(e) => { const t = e.currentTarget.value.trim(); if (t) ecrireSujet({ ...s, texte: t }); }}></textarea></label>
                <p class="discret">Demandé le {jourEnLettres(s.cree).toLowerCase()} · porté {s.porte.length} jour{s.porte.length > 1 ? 's' : ''}</p>
                <button type="button" class="lien gris" onclick={() => { if (sur === s.id) retirerSujet(s.id); else sur = s.id; }}>{sur === s.id ? 'Toucher encore pour supprimer' : 'Supprimer'}</button>
              </div>
            {/if}
          </li>
        {/each}
      </ul>
    {:else}
      <p class="vide">Écris ta première demande. Elle restera ici jusqu’à la réponse.</p>
    {/if}
  {:else if proches.length}
    {#each groupes as g (g.c)}
      <p class="rubrique groupe">{g.c}</p>
      <ul class="liste filets">
        {#each g.l as p (p.id)}
          {@const prie = p.porte.includes(jour)}
          <li>
            <div class="ligne">
              <button type="button" class="corps" aria-expanded={ouvert === p.id} onclick={() => deplier(p.id)}>
                <span class="t">{p.nom}</span><span class="d">{p.pour || 'Ajouter ce que je demande'}</span>
              </button>
              <button type="button" class="coche" aria-label={`J’ai prié pour ${p.nom}`} aria-pressed={prie} onclick={() => ecrirePersonne(basculerPorte(p, jour))}>{prie ? '✓' : ''}</button>
            </div>
            {#if ouvert === p.id}
              <div class="detail">
                <label>Ce que je demande<textarea class="champ" rows="2" value={p.pour} onchange={(e) => ecrirePersonne({ ...p, pour: e.currentTarget.value.trim() })}></textarea></label>
                <label>Cercle<select class="champ" value={p.cercle} onchange={(e) => ecrirePersonne({ ...p, cercle: e.currentTarget.value })}>{#each CERCLES as c (c)}<option>{c}</option>{/each}</select></label>
                <button type="button" class="lien gris" onclick={() => { if (sur === p.id) retirerPersonne(p.id); else sur = p.id; }}>{sur === p.id ? 'Toucher encore pour retirer' : 'Retirer'}</button>
              </div>
            {/if}
          </li>
        {/each}
      </ul>
    {/each}
  {:else}
    <p class="vide">Nomme ceux que tu veux porter devant lui : famille, frères et sœurs, ceux que tu veux gagner.</p>
  {/if}
</Coque>

<style>
  .segment { display: flex; gap: 8px; margin: -6px 0 14px; }
  .segment a { display: flex; align-items: center; min-height: 44px; border-radius: 22px; text-decoration: none; }
  .segment a[aria-current] { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .ajout { margin-bottom: 14px; }
  .cercles { display: flex; flex-wrap: wrap; gap: 6px; margin: -4px 0 16px; }
  .ligne { display: flex; align-items: center; gap: 12px; }
  .corps { flex: 1; min-width: 0; min-height: 62px; display: flex; flex-direction: column; justify-content: center; gap: 2px; padding: 10px 0; background: none; border: 0; text-align: left; overflow-wrap: anywhere; }
  .t { font-family: var(--serif); font-size: 20px; line-height: 1.3; }
  .d { font-size: 13px; color: var(--gris); }
  .detail { display: flex; flex-direction: column; gap: 10px; padding: 0 0 14px; }
  .detail p { margin: 0; }
  label { display: flex; flex-direction: column; gap: 4px; font-size: 13px; color: var(--gris); }
  select.champ { min-height: 46px; }
  .groupe { margin: 18px 0 8px; }
  .vide { font-family: var(--serif); font-size: 19px; line-height: 1.5; color: var(--gris); }
</style>
