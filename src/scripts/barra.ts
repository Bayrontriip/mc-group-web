import { manana } from '../data/solicitud';

export function iniciar(raiz: HTMLElement): void {
  const fecha = raiz.querySelector<HTMLInputElement>('[name="desde"]');
  if (fecha) fecha.min = manana();
}
