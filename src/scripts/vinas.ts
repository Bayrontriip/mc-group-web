const momentos: [number, string, string][] = [
  [15, 'Mañana', 'El rocío todavía está en las hojas y el valle despierta despacio.'],
  [45, 'Media tarde', 'Se camina entre las parras y alguien cuenta cómo empezó todo.'],
  [75, 'Atardecer', 'La luz baja, llega la mesa y la conversación toma su propio ritmo.'],
  [101, 'Noche', 'Adentro, el olor a madera. Nadie tiene apuro por irse.'],
];

export function iniciar(raiz: HTMLElement, signal: AbortSignal): void {
  const hora = raiz.querySelector<HTMLInputElement>('[data-hora]');
  const frase = raiz.querySelector<HTMLElement>('[data-frase]');
  if (!hora || !frase) return;
  const pintar = (): void => {
    const v = Number(hora.value);
    raiz.style.setProperty('--t', String(v / 100));
    const m = momentos.find(([tope]) => v < tope);
    if (!m) return;
    hora.setAttribute('aria-valuetext', m[1]);
    if (frase.textContent !== m[2]) frase.textContent = m[2];
  };
  hora.addEventListener('input', pintar, { signal });
  pintar();
}
