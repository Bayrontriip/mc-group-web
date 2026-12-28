import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Filtra elementos `[data-grupos]` y guarda la elección en la URL (?tipo=naturaleza). */
export function iniciar(raiz: HTMLElement, signal: AbortSignal): void {
  const form = raiz.querySelector<HTMLFormElement>('[data-filtros]');
  const cuenta = raiz.querySelector<HTMLElement>('[data-cuenta]');
  const items = [...raiz.querySelectorAll<HTMLElement>('[data-grupos]')];
  if (!form) return;
  form.hidden = false;
  const aplicar = (tipo: string, guardar: boolean): void => {
    let n = 0;
    items.forEach((el) => {
      const ver = tipo === 'todo' || (el.dataset['grupos'] ?? '').split(' ').includes(tipo);
      el.hidden = !ver;
      if (ver) n += 1;
    });
    raiz.toggleAttribute('data-filtrado', tipo !== 'todo');
    if (cuenta) cuenta.textContent = n === 1 ? '1 resultado' : `${n} resultados`;
    if (guardar) {
      const url = new URL(location.href);
      if (tipo === 'todo') url.searchParams.delete('tipo'); else url.searchParams.set('tipo', tipo);
      history.replaceState(history.state, '', url);
    }
    ScrollTrigger.refresh();
  };
  const pedido = new URLSearchParams(location.search).get('tipo') ?? 'todo';
  const radio = [...form.querySelectorAll<HTMLInputElement>('input')].find((r) => r.value === pedido);
  if (radio) radio.checked = true;
  aplicar(radio ? pedido : 'todo', false);
  form.addEventListener('change', (e) => aplicar((e.target as HTMLInputElement).value, true), { signal });
  form.addEventListener('submit', (e) => e.preventDefault(), { signal });
}
