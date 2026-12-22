<script lang="ts">
  // Un bloc en relief (face, dessus, côté), pour tous les dessins.
  let { x, y, w, h, p = 14, ton = 'clair' }: { x: number; y: number; w: number; h: number; p?: number; ton?: 'clair' | 'moyen' | 'sombre' | 'vide' | 'ici' } = $props();
  const q = $derived(p * 0.62);
  const tons = {
    clair: ['var(--encre)', 'var(--moyen)', 'var(--sombre)', 'var(--papier)'],
    moyen: ['var(--moyen)', 'var(--encre)', 'var(--sombre)', 'var(--papier)'],
    sombre: ['var(--sombre)', 'var(--moyen)', 'var(--trait)', 'var(--papier)'],
    vide: ['var(--carte-papier)', 'var(--cadre)', 'var(--papier)', 'var(--sombre)'],
    ici: ['var(--rouge)', 'var(--rouge)', 'var(--rouge)', 'var(--papier)']
  };
  const t = $derived(tons[ton]);
</script>

<g stroke={t[3]} stroke-width="1.5" stroke-linejoin="round">
  <path d="M{x} {y}l{p} {-q}h{w}l{-p} {q}z" fill={t[1]} />
  <path d="M{x + w} {y}l{p} {-q}v{h}l{-p} {q}z" fill={t[2]} />
  <path d="M{x} {y}h{w}v{h}h{-w}z" fill={t[0]} />
</g>
