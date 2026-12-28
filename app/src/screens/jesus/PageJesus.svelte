<script lang="ts">
  // Poser les 4 icônes « JESUS » (spec §45), dans Safari, sans connexion. /jesus : les 4 liens ; /jesus/<id> : une icône.
  // Que des liens ordinaires (rechargement complet) : l'iPhone lit l'icône et le nom dans la page chargée.
  import { ICONES_JESUS, iconeDuChemin } from './icones.ts';

  const icone = iconeDuChemin(location.pathname);
  const suivante = icone ? ICONES_JESUS[ICONES_JESUS.indexOf(icone) + 1] : undefined;
</script>

<main>
  {#if icone}
    <img src="/jesus/{icone.id}-192.png" alt="Icône {icone.lettres}" width="120" height="120" />
    <h1 class="titre">{icone.nom}</h1>
    <p>Touche <strong>Partager</strong>, puis <strong>«&nbsp;Sur l’écran d’accueil&nbsp;»</strong>, puis <strong>Ajouter</strong>.</p>
    <p class="discret">Laisse « Ouvrir comme app web » activé, si l’iPhone le propose.</p>
    {#if suivante}<a class="cta" href="/jesus/{suivante.id}">Icône suivante : {suivante.lettres}</a>{/if}
    <a class="retour" href="/jesus">Les 4 icônes</a>
  {:else}
    <h1 class="titre">JESUS dans le dock</h1>
    <ol>
      <li>Dans Safari, touche les liens un par un, dans l’ordre.</li>
      <li>Sur chaque page : Partager, «&nbsp;Sur l’écran d’accueil&nbsp;», Ajouter.</li>
      <li>Libère le dock et glisses-y JE, S, U, S, de gauche à droite.</li>
    </ol>
    <p class="discret">Le nom de chaque icône est écrit dedans : l’iPhone n’affiche aucun nom sous les icônes du dock.</p>
    <nav aria-label="Les 4 icônes">
      {#each ICONES_JESUS as i (i.id)}
        <a href="/jesus/{i.id}">
          <img src="/jesus/{i.id}-192.png" alt="{i.lettres} :" width="64" height="64" />
          <span>{i.nom}</span>
        </a>
      {/each}
    </nav>
  {/if}
</main>

<style>
  main { min-height: 100%; max-width: 440px; margin: 0 auto; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; text-align: center; padding: calc(var(--haut-sûr, 0px) + 32px) 20px 32px; }
  h1 { font-size: 28px; }
  p { font-size: 16px; line-height: 1.5; }
  img { border-radius: 22.37%; }
  .discret { font-size: 13px; color: var(--muted); }
  ol { margin: 0; padding-left: 22px; text-align: left; font-size: 15px; line-height: 1.5; display: flex; flex-direction: column; gap: 6px; }
  nav { display: flex; gap: 14px; margin-top: 12px; }
  nav a { width: 72px; display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 12px; color: var(--muted); }
  .cta { margin-top: 8px; min-height: 52px; padding: 0 24px; border-radius: 16px; background: var(--inverse); color: var(--inverse-texte); font-weight: 600; display: flex; align-items: center; }
  .retour { min-height: 44px; display: flex; align-items: center; color: var(--muted); font-size: 14px; }
</style>
