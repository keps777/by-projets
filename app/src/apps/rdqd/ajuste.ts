/** Une zone de texte qui grandit avec ce qu'on écrit. */
export function ajuste(el: HTMLTextAreaElement, _valeur?: string) {
  const faire = () => { el.style.height = 'auto'; el.style.height = `${el.scrollHeight + 2}px`; };
  el.addEventListener('input', faire);
  requestAnimationFrame(faire);
  return { update: () => requestAnimationFrame(faire), destroy: () => el.removeEventListener('input', faire) };
}
