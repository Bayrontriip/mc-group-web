export function iniciar(raiz: HTMLElement, signal: AbortSignal): void {
  const estado = raiz.querySelector<HTMLElement>('[data-estado]');
  const lista = new Intl.ListFormat('es', { type: 'conjunction' });
  raiz.querySelector('form')?.addEventListener('submit', (e) => e.preventDefault(), { signal });
  raiz.addEventListener('change', () => {
    const casillas = [...raiz.querySelectorAll<HTMLInputElement>('[data-luz-de]')];
    casillas.forEach((c) => raiz.querySelector(`[data-ventana="${c.dataset['luzDe']}"]`)?.toggleAttribute('data-luz', c.checked));
    const elegidas = casillas.filter((c) => c.checked).map((c) => c.value.toLowerCase());
    if (estado) estado.textContent = elegidas.length ? `Buscaríamos un lugar que priorice ${lista.format(elegidas)}. Así empieza una buena recomendación.` : 'Elige lo que te importa y enciende las ventanas.';
  }, { signal });
}
