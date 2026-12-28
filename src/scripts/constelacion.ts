export function iniciar(raiz: HTMLElement, signal: AbortSignal): void {
  const estrellas = [...raiz.querySelectorAll<HTMLButtonElement>('[data-estrella]')];
  const linea = raiz.querySelector('[data-linea]');
  const estado = raiz.querySelector<HTMLElement>('[data-estado]');
  const reiniciar = raiz.querySelector<HTMLButtonElement>('[data-reiniciar]');
  if (!linea || !estado || !reiniciar) return;
  let orden: HTMLButtonElement[] = [];
  const pintar = (): void => {
    linea.setAttribute('points', orden.map((e) => `${e.dataset['x']},${e.dataset['y']}`).join(' '));
    estrellas.forEach((e) => e.setAttribute('aria-pressed', String(orden.includes(e))));
    const lista = orden.length === estrellas.length;
    raiz.toggleAttribute('data-lista', lista);
    reiniciar.hidden = !lista;
    const faltan = estrellas.length - orden.length;
    estado.textContent = lista ? '«Tú no solo viajas, tú vives la experiencia».'
      : orden.length === 0 ? 'Elige una estrella para comenzar. No hay un orden correcto.'
      : `${faltan === 1 ? 'Falta una estrella' : `Faltan ${faltan} estrellas`}. Sigue tu propio dibujo.`;
  };
  estrellas.forEach((e) => e.addEventListener('click', () => {
    orden = orden.includes(e) ? orden.filter((x) => x !== e) : [...orden, e];
    pintar();
  }, { signal }));
  reiniciar.addEventListener('click', () => { orden = []; pintar(); estrellas[0]?.focus(); }, { signal });
}
