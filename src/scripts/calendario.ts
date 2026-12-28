import { aIso, deIso, legible, manana, sumar } from '../data/solicitud';

export type Rango = { desde: string; hasta: string };
type Opciones = { rango: boolean; valor: Rango; alCambiar: (v: Rango) => void; signal: AbortSignal };

/** Calendario accesible: ratón, táctil y teclado (flechas, Inicio, Fin, RePág y AvPág). */
export function crearCalendario(raiz: HTMLElement, { rango, valor, alCambiar, signal }: Opciones): { poner: (v: Rango) => void } {
  const uno = <T extends Element>(s: string): T => raiz.querySelector<T>(s)!;
  const titulo = uno<HTMLElement>('[data-mes]');
  const cuerpo = uno<HTMLTableSectionElement>('tbody');
  const min = manana();
  const tope = deIso(min); tope.setMonth(tope.getMonth() + 18);
  const max = aIso(tope);
  let v = { ...valor };
  let foco = v.desde || min;
  const dentro = (f: string): string => (f < min ? min : f > max ? max : f);

  const pintar = (enfocar = false): void => {
    const f = deIso(foco); const mes = f.getMonth();
    const primero = new Date(f.getFullYear(), mes, 1);
    titulo.textContent = new Intl.DateTimeFormat('es-CL', { month: 'long', year: 'numeric' }).format(primero);
    uno<HTMLButtonElement>('[data-antes]').disabled = aIso(primero) <= min;
    uno<HTMLButtonElement>('[data-despues]').disabled = aIso(new Date(f.getFullYear(), mes + 1, 1)) > max;
    let dia = sumar(aIso(primero), -((primero.getDay() + 6) % 7));
    const filas: HTMLTableRowElement[] = [];
    do {
      const tr = document.createElement('tr');
      for (let i = 0; i < 7; i += 1) {
        const td = document.createElement('td');
        if (deIso(dia).getMonth() === mes) {
          const b = document.createElement('button');
          const elegido = dia === v.desde || dia === v.hasta;
          b.type = 'button'; b.dataset['dia'] = dia; b.textContent = String(deIso(dia).getDate());
          b.disabled = dia < min || dia > max;
          b.tabIndex = dia === foco ? 0 : -1;
          b.setAttribute('aria-label', legible(dia)); b.setAttribute('aria-pressed', String(elegido));
          if (v.hasta && dia >= v.desde && dia <= v.hasta) td.dataset['entre'] = dia === v.desde ? 'inicio' : dia === v.hasta ? 'fin' : '';
          td.append(b);
        }
        tr.append(td);
        dia = sumar(dia, 1);
      }
      filas.push(tr);
    } while (deIso(dia).getMonth() === mes);
    cuerpo.replaceChildren(...filas);
    if (enfocar) cuerpo.querySelector<HTMLElement>(`[data-dia="${foco}"]`)?.focus();
  };
  const mover = (meses: number, enfocar: boolean): void => {
    const f = deIso(foco); const dia = f.getDate();
    f.setDate(1); f.setMonth(f.getMonth() + meses);
    f.setDate(Math.min(dia, new Date(f.getFullYear(), f.getMonth() + 1, 0).getDate()));
    foco = dentro(aIso(f)); pintar(enfocar);
  };

  uno<HTMLElement>('[data-antes]').addEventListener('click', () => mover(-1, false), { signal });
  uno<HTMLElement>('[data-despues]').addEventListener('click', () => mover(1, false), { signal });
  cuerpo.addEventListener('click', (e) => {
    const dia = (e.target as HTMLElement).closest<HTMLElement>('[data-dia]')?.dataset['dia'];
    if (!dia) return;
    v = rango && v.desde && !v.hasta && dia > v.desde ? { desde: v.desde, hasta: dia } : { desde: dia, hasta: '' };
    foco = dia; pintar(true); alCambiar(v);
  }, { signal });
  cuerpo.addEventListener('keydown', (e) => {
    const semana = (deIso(foco).getDay() + 6) % 7;
    const paso = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -semana, End: 6 - semana }[e.key];
    if (paso !== undefined) { e.preventDefault(); foco = dentro(sumar(foco, paso)); pintar(true); }
    if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); mover(e.key === 'PageUp' ? -1 : 1, true); }
  }, { signal });
  pintar();
  return { poner: (n) => { v = { ...n }; if (v.desde) foco = dentro(v.desde); pintar(); } };
}
