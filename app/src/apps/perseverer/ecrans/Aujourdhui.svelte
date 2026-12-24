<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import Signe from '../../commun/Signe.svelte';
  import Feu from '../composants/Feu.svelte';
  import Verset from '../composants/Verset.svelte';
  import VoletFrere from '../composants/VoletFrere.svelte';
  import { ACTES, type Donnees, type Frere } from '../modele.ts';
  import { avecNouvelle, etats, phrase, sansNouvelle } from '../logique.ts';
  import { lienAppel, lienWhatsApp } from '../telephone.ts';
  import { initiale } from '../dates.ts';
  import { changerFrere } from '../depot.ts';
  import { onglets } from '../onglets.ts';

  let { donnees, auj }: { donnees: Donnees; auj: string } = $props();

  let choisi = $state<string | null>(null);
  let volet = $state<{ frere: Frere | null } | null>(null);

  const liste = $derived(etats(donnees.freres, donnees.notes, auj));
  const e = $derived(liste.find((x) => x.frere.id === choisi) ?? liste[0] ?? null);
  const appel = $derived(e ? lienAppel(e.frere.tel) : null);
  const whatsapp = $derived(e ? lienWhatsApp(e.frere.tel) : null);
  const titre = $derived(!liste.length ? 'Qui entoure ton feu\u00a0?' : liste.some((x) => x.ecart) ? 'Qui manque autour du feu\u00a0?' : 'Tous autour du feu.');

  const ajouter = () => (volet = { frere: null });
  function nouvelles(id: string): void {
    choisi = id;
    changerFrere(id, (f) => avecNouvelle(f, auj));
  }
  const action = $derived(
    !e ? { label: 'Ajouter un frère ou une sœur', onclick: ajouter }
    : e.derniere === auj ? { label: 'Ajouter quelqu’un', onclick: ajouter }
    : { label: `J’ai eu des nouvelles de ${e.frere.prenom}`, onclick: () => nouvelles(e.frere.id) }
  );
</script>

<Coque relief {titre} surtitre="Persévérer" {action} onglets={onglets('jour')}>
  <Feu etats={liste} choisi={e?.frere.id ?? null} onchoisir={(id) => (choisi = id)} />
  {#if e}
    <button type="button" class="epaisse" onclick={() => (volet = { frere: e.frere })} aria-label={`${e.frere.prenom} : ${phrase(e)}. Modifier`}>
      <span class="ligne-carte">
        <span class="pastille" class:rouge={e.ecart} class:fort={!e.ecart}>{initiale(e.frere.prenom)}</span>
        <span class="corps"><strong>{e.frere.prenom}</strong><small>{phrase(e)}</small></span>
        <span class="chevron" aria-hidden="true">›</span>
      </span>
    </button>
    {#if appel}
      <div class="clavier">
        <a class="touche active" href={appel} aria-label={`Appeler ${e.frere.prenom}`}><Signe nom="combine" />Appeler</a>
        {#if whatsapp}
          <a class="touche" href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label={`Écrire à ${e.frere.prenom} sur WhatsApp`}><Signe nom="bulle" />Écrire</a>
          <a class="touche" href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label={`Envoyer un vocal à ${e.frere.prenom} sur WhatsApp`}><Signe nom="micro" />Vocal</a>
        {/if}
      </div>
      <p class="aide">{whatsapp ? 'Écrire et Vocal ouvrent WhatsApp : c’est toi qui envoies.' : 'Ajoute l’indicatif du pays au numéro pour écrire sur WhatsApp.'}</p>
    {:else}
      <button type="button" class="lien bloc" onclick={() => (volet = { frere: e.frere })}>Ajouter son numéro pour appeler ou écrire</button>
    {/if}
    <div class="liens">
      <button type="button" class="lien gris" onclick={ajouter}>Ajouter quelqu’un</button>
      {#if e.frere.nouvelles.includes(auj)}<button type="button" class="lien gris" onclick={() => changerFrere(e.frere.id, (f) => sansNouvelle(f, auj))}>Annuler les nouvelles d’aujourd’hui</button>{/if}
    </div>
  {:else}
    <p class="discret centre">Ajoute ceux avec qui tu veux persévérer : un prénom suffit. Tout reste privé.</p>
  {/if}
  <Verset {...ACTES} />
  {#if volet}<VoletFrere frere={volet.frere} {auj} onfermer={() => (volet = null)} ongarde={(id) => (choisi = id)} />{/if}
</Coque>
