<script lang="ts">
  // Un mouvement d'un parcours guidé : un verset, des invitations qu'on ouvre ou qu'on coche, ses propres mots.
  import Coque from '../../commun/Coque.svelte';
  import Verset from '../composants/Verset.svelte';
  import Personnes from '../composants/Personnes.svelte';
  import Sujets from '../composants/SujetsMouvement.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { tempsParJour } from '../../commun/donnees.ts';
  import type { Invitation, Parcours } from '../contenu/types.ts';
  import { ajouterLigne, ajouterSujet, cleLibre, etatChrono, jourPriere, lignesDu, retirerLigne, secondesChrono } from '../magasin.svelte.ts';
  import { duree, dureeChrono, phraseInvitation, phraseLibre } from '../logique.ts';
  import { refAffichee } from '../versets.ts';
  import { ui } from '../etat.svelte.ts';

  let { parcours, rang }: { parcours: Parcours; rang: number } = $props();

  const m = $derived(parcours.mouvements[rang]);
  $effect(() => { ui.dernier = `/priere/p/${parcours.id}/${rang}`; });
  const suivant = $derived(parcours.mouvements[rang + 1]);
  const jour = $derived(jourPriere());
  const lignes = $derived(lignesDu(jour));
  const ici = $derived(lignes.filter((l) => l.cle.startsWith(`${m.id}.`)));
  const posees = $derived(new Set(lignes.map((l) => l.cle)));

  // Ce qui est tapé mais pas encore ajouté ; la zone privée n'est jamais enregistrée.
  let ouverte = $state('');
  let detail = $state('');
  let libre = $state('');
  let poids = $state('');

  const cle = (i: Invitation) => `${m.id}.${i.id}`;
  function ouvrir(i: Invitation) {
    ouverte = ouverte === i.id ? '' : i.id;
    const texte = lignes.find((l) => l.cle === cle(i))?.texte ?? '';
    detail = texte.startsWith(`${i.amorce} : `) ? texte.slice(i.amorce.length + 3) : '';
  }
  function cocher(i: Invitation) {
    if (posees.has(cle(i))) retirerLigne(cle(i), jour);
    else ajouterLigne({ cle: cle(i), texte: phraseInvitation(i.amorce, ouverte === i.id ? detail : '') }, jour);
  }
  function dite(e: Event, i: Invitation) {
    e.preventDefault();
    ajouterLigne({ cle: cle(i), texte: phraseInvitation(i.amorce, detail) }, jour);
    ouverte = '';
  }
  function ajouterLibre() {
    const texte = phraseLibre(libre);
    if (texte) ajouterLigne({ cle: cleLibre(`${m.id}.libre`), texte }, jour);
    libre = '';
  }
  function garder() {
    ajouterSujet(poids);
    poids = '';
    dire('Gardé dans tes sujets de prière.');
  }
  function continuer() {
    ajouterLibre();
    routeur.aller(suivant ? `/priere/p/${parcours.id}/${rang + 1}` : `/priere/psaume?parcours=${parcours.id}`);
  }

  const rdqd = $derived(m.special === 'aujourdhui' ? tempsParJour('DDEWG').get(jour) ?? 0 : 0);
  const cleRdqd = $derived(`${m.id}.rdqd`);

  const rien = $derived(!ici.length && !libre.trim() && !poids.trim());
  const action = $derived({ label: suivant ? `${rien ? 'Passer à' : 'Continuer'} : ${suivant.nom}` : parcours.id === 'grace' ? 'Voir mon psaume' : 'Terminer', onclick: continuer });
</script>

<Coque titre={m.titre} surtitre={`${parcours.nom} · ${rang + 1} sur ${parcours.mouvements.length}`} retour="/priere" {action}>
  <nav class="barre" aria-label="Mouvements">
    {#each parcours.mouvements as x, i (x.id)}
      <a href={`/priere/p/${parcours.id}/${i}`} aria-label={x.nom} aria-current={i === rang ? 'step' : undefined} class:passe={i < rang}><span></span></a>
    {/each}
  </nav>
  {#if etatChrono() === 'cours'}<a class="chrono" href="/priere/temps">{dureeChrono(secondesChrono())} · écran sombre</a>{/if}

  <p class="intro">{m.intro}</p>
  <Verset ref={m.ouverture} />

  {#if m.prive}
    <div class="bloc">
      <textarea class="champ" rows="4" aria-label={m.prive.invite} placeholder={m.prive.invite} bind:value={poids}></textarea>
      <p class="note-privee">{m.prive.note}</p>
      {#if m.id === 'pese' && poids.trim()}<button type="button" class="lien" onclick={garder}>Le garder comme sujet de prière</button>{/if}
    </div>
  {/if}
  {#if m.special === 'personnes'}<Personnes mouvement={m.id} {jour} {posees} />{/if}
  {#if m.special === 'sujets'}<Sujets mouvement={m.id} {jour} {posees} remercier={parcours.id === 'grace'} />{/if}
  {#if rdqd > 0}
    <div class="bloc rdqd">
      <span><span class="t">{duree(rdqd)} avec lui aujourd’hui</span><span class="discret">Ta rencontre (RDQD)</span></span>
      <button type="button" class="coche" aria-label="Remercier pour ma rencontre" aria-pressed={posees.has(cleRdqd)}
        onclick={() => (posees.has(cleRdqd) ? retirerLigne(cleRdqd, jour) : ajouterLigne({ cle: cleRdqd, texte: `Tu m’as gardé ${duree(rdqd)} près de toi` }, jour))}>{posees.has(cleRdqd) ? '✓' : '+'}</button>
    </div>
  {/if}

  <ul class="liste filets invitations">
    {#each m.invitations as i (i.id)}
      <li>
        <div class="ligne">
          <button type="button" class="ouvrir" aria-expanded={ouverte === i.id} onclick={() => ouvrir(i)}>
            <span class="t serif-titre">{i.titre}</span><span class="r">{refAffichee(i.ref)}</span>
          </button>
          <button type="button" class="coche" aria-label={`Ajouter à mon psaume : ${i.titre}`} aria-pressed={posees.has(cle(i))} onclick={() => cocher(i)}>{posees.has(cle(i)) ? '✓' : '+'}</button>
        </div>
        {#if ouverte === i.id}
          <form class="detail" onsubmit={(e) => dite(e, i)}>
            <Verset ref={i.ref} />
            <p class="question">{i.question}</p>
            <p class="amorce">{i.amorce}…</p>
            <textarea class="champ" rows="2" aria-label={`Avec tes mots : ${i.titre}`} placeholder="Ajoute tes mots, si tu veux" bind:value={detail}></textarea>
            <button type="submit" class="second">Le lui dire</button>
          </form>
        {/if}
      </li>
    {/each}
  </ul>

  <form class="ajout libre" onsubmit={(e) => { e.preventDefault(); ajouterLibre(); }}>
    <input class="champ" aria-label="Avec tes mots" placeholder={m.libre} enterkeyhint="done" bind:value={libre} />
    <button type="submit" aria-label="Ajouter">+</button>
  </form>

  {#if ici.length}
    <p class="rubrique dans">Dans ton psaume</p>
    <ul class="dits">
      {#each ici as l (l.cle)}
        <li><span>{l.texte}</span><button type="button" aria-label={`Retirer : ${l.texte}`} onclick={() => retirerLigne(l.cle, jour)}>×</button></li>
      {/each}
    </ul>
  {/if}
</Coque>

<style>
  :global(.coque:has(.barre) h1) { text-wrap: balance; }
  .barre { display: flex; gap: 6px; margin: -12px 0 0; }
  .barre a { flex: 1; height: 28px; display: flex; align-items: center; }
  .barre span { display: block; width: 100%; height: 3px; background: var(--trait); }
  .barre a.passe span { background: var(--encre); }
  .barre a[aria-current] span { background: var(--rouge); height: 5px; }
  .chrono { display: block; width: fit-content; margin-left: auto; min-height: 32px; padding: 4px 0; font-size: 13px; color: var(--gris); font-variant-numeric: tabular-nums; }
  .intro { margin: 10px 0 18px; font-size: 16px; line-height: 1.5; }
  .bloc { margin-top: 20px; }
  .note-privee { margin: 6px 0 0; font-size: 13px; color: var(--gris); }
  .rdqd { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 0; border-top: 1px solid var(--trait); }
  .rdqd > span { display: flex; flex-direction: column; }
  .invitations { margin-top: 20px; }
  .ligne { display: flex; align-items: center; gap: 12px; }
  .ouvrir { flex: 1; min-width: 0; min-height: 62px; display: flex; flex-direction: column; justify-content: center; gap: 2px; padding: 10px 0; background: none; border: 0; text-align: left; }
  .t { font-size: 20px; line-height: 1.25; }
  .r { font-size: 13px; color: var(--gris); }
  .detail { display: flex; flex-direction: column; gap: 10px; padding: 0 0 18px; }
  .question { margin: 4px 0 0; font-weight: 600; line-height: 1.45; }
  .amorce { margin: 0; font-family: var(--serif); font-style: italic; font-size: 18px; }
  .libre { margin-top: 18px; }
  .dans { margin: 22px 0 4px; }
  .dits { list-style: none; margin: 0; padding: 0; }
  .dits li { display: flex; align-items: center; gap: 8px; font-family: var(--serif); font-size: 18px; line-height: 1.35; }
  .dits li span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .dits button { flex: none; width: 44px; height: 44px; background: none; border: 0; color: var(--gris); font-size: 22px; }
</style>
