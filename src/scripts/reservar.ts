import { corta, esFecha, legible, manana, type Fila } from '../data/solicitud';
import { crearCalendario } from './calendario';
import { mostrarEnvio, validarDatos } from './envio';

const CLAVE = 'mc-reserva';
type Reserva = { paso: number; experiencias: string[]; ayuda: boolean; desde: string; hasta: string; sinFecha: boolean; adultos: number; ninos: number };
const inicial: Reserva = { paso: 0, experiencias: [], ayuda: false, desde: '', hasta: '', sinFecha: false, adultos: 2, ninos: 0 };

/** Reserva en cuatro pasos. Solo se recuerda el viaje, nunca los datos personales. */
export function iniciar(raiz: HTMLElement, signal: AbortSignal): void {
  const uno = <T extends Element>(s: string): T => raiz.querySelector<T>(s)!;
  const todos = <T extends Element>(s: string): T[] => [...raiz.querySelectorAll<T>(s)];
  const form = uno<HTMLFormElement>('form');
  const pasos = todos<HTMLElement>('[data-paso]');
  const casillas = todos<HTMLInputElement>('[name="experiencias"]');
  const aviso = uno<HTMLElement>('[data-aviso]');
  const envio = uno<HTMLElement>('[data-envio]');
  const campo = (n: string): HTMLInputElement => uno<HTMLInputElement>(`[name="${n}"]`);

  let r: Reserva = { ...inicial };
  try { r = { ...inicial, ...(JSON.parse(sessionStorage.getItem(CLAVE) ?? '{}') as Partial<Reserva>) }; } catch { /* sin almacenamiento */ }
  const guardar = (): void => { try { sessionStorage.setItem(CLAVE, JSON.stringify({ ...r, paso: Math.min(r.paso, 2) })); } catch { /* sigue funcionando */ } };
  const valida = (id: string): boolean => casillas.some((c) => c.value === id);

  // Datos que llegan desde el inicio o desde una experiencia.
  const q = new URLSearchParams(location.search);
  if ([...q.keys()].length) {
    const e = q.get('experiencia');
    if (e && valida(e)) { if (!r.experiencias.includes(e)) r.experiencias = [...r.experiencias, e]; r.ayuda = false; } else if (e === '') { r.experiencias = []; r.ayuda = true; }
    const f = q.get('desde');
    if (esFecha(f) && f >= manana()) { r.desde = f; r.hasta = ''; r.sinFecha = false; }
    const p = Number(q.get('personas'));
    if (Number.isInteger(p) && p >= 1 && p <= 99) { r.adultos = p; r.ninos = 0; }
    r.paso = r.experiencias.length || r.ayuda ? 1 : 0;
    history.replaceState(history.state, '', location.pathname);
  }
  r.experiencias = r.experiencias.filter(valida);
  if (r.desde && r.desde < manana()) { r.desde = ''; r.hasta = ''; }

  const textoExperiencia = (): string => r.experiencias.map((id) => casillas.find((c) => c.value === id)?.dataset['nombre'] ?? id).join(', ') || (r.ayuda ? 'Quiero ayuda para elegir' : '');
  const textoFecha = (f: (s: string) => string): string => r.sinFecha ? 'Por definir' : r.desde ? (r.hasta ? `${f(r.desde)} al ${f(r.hasta)}` : f(r.desde)) : '';
  const textoPersonas = (): string => `${r.adultos} ${r.adultos === 1 ? 'adulto' : 'adultos'}${r.ninos ? ` y ${r.ninos} ${r.ninos === 1 ? 'niño' : 'niños'}` : ''}`;

  /** Primer requisito pendiente de un paso, o vacío si está completo. */
  const falta = (paso: number): string => {
    if (paso === 0 && !r.experiencias.length && !r.ayuda) return 'Elige una experiencia o pide ayuda para elegir.';
    if (paso === 1 && !r.desde && !r.sinFecha) return 'Marca una fecha, o indica que todavía no la tienes.';
    if (paso === 1 && !(campo('adultos').checkValidity() && campo('ninos').checkValidity())) return 'Revisa el número de personas.';
    return '';
  };
  const alcanzable = (): number => (falta(0) ? 0 : falta(1) ? 1 : 2);

  const resumir = (): void => {
    const datos: Record<string, string> = { experiencia: textoExperiencia(), fecha: textoFecha(corta), personas: textoPersonas() };
    todos<HTMLElement>('[data-r]').forEach((el) => { el.textContent = datos[el.dataset['r'] ?? ''] || 'Por elegir'; });
    todos<HTMLButtonElement>('[data-ir]').forEach((b, i) => {
      b.disabled = i === 3 || i > alcanzable();
      b.toggleAttribute('data-hecho', i < r.paso);
      if (i === r.paso) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
  };
  const ver = (paso: number, foco = true): void => {
    r.paso = paso;
    const fin = paso === 3;
    pasos.forEach((p, i) => { p.hidden = i !== paso; });
    uno<HTMLElement>('[data-rejilla]').hidden = fin;
    envio.hidden = !fin;
    aviso.textContent = '';
    uno<HTMLElement>('[data-atras]').toggleAttribute('data-oculto', paso === 0);
    uno<HTMLElement>('[data-sigue]').textContent = paso === 2 ? 'Revisar solicitud' : 'Continuar';
    guardar(); resumir();
    if (foco) {
      scrollTo({ top: 0, behavior: 'instant' });
      if (!fin) pasos[paso]?.querySelector<HTMLElement>('legend')?.focus({ preventScroll: true });
    }
  };
  const terminar = (): void => {
    const f = new FormData(form);
    const t = (n: string): string => String(f.get(n) ?? '').trim();
    const filas: Fila[] = [
      ['Experiencia', textoExperiencia()], ['Fecha', textoFecha(legible)], ['Personas', textoPersonas()],
      ['Nombre', t('nombre')], ['Empresa', t('organizacion')], ['Responder por', t('medio')], ['Teléfono', t('telefono')], ['Correo', t('correo')], ['Comentario', t('comentario')],
    ];
    ver(3);
    mostrarEnvio(envio, {
      asunto: 'Solicitud de reserva', saludo: 'Hola MC Group, quiero solicitar esta reserva:', filas: filas.filter(([, v]) => v),
      ...(r.desde && !r.sinFecha ? { desde: r.desde, hasta: r.hasta } : {}),
    });
  };

  const cal = crearCalendario(uno<HTMLElement>('[data-calendario]'), {
    rango: true, valor: { desde: r.desde, hasta: r.hasta }, signal,
    alCambiar: (v) => { r = { ...r, ...v, sinFecha: false }; campo('sinFecha').checked = false; aviso.textContent = ''; guardar(); resumir(); },
  });
  casillas.forEach((c) => { c.checked = r.experiencias.includes(c.value); });
  campo('ayuda').checked = r.ayuda; campo('sinFecha').checked = r.sinFecha;
  campo('adultos').value = String(r.adultos); campo('ninos').value = String(r.ninos);

  form.addEventListener('input', (e) => {
    const c = e.target as HTMLInputElement;
    if (c.name === 'experiencias') { r.experiencias = casillas.filter((x) => x.checked).map((x) => x.value); if (r.experiencias.length) { r.ayuda = false; campo('ayuda').checked = false; } }
    if (c.name === 'ayuda') { r.ayuda = c.checked; if (c.checked) { r.experiencias = []; casillas.forEach((x) => { x.checked = false; }); } }
    if (c.name === 'sinFecha') { r.sinFecha = c.checked; if (c.checked) { r.desde = ''; r.hasta = ''; cal.poner({ desde: '', hasta: '' }); } }
    if ((c.name === 'adultos' || c.name === 'ninos') && c.checkValidity() && c.value) r[c.name] = Number(c.value);
    if (c.getAttribute('aria-invalid') === 'true') validarDatos(form);
    aviso.textContent = ''; guardar(); resumir();
  }, { signal });
  todos<HTMLButtonElement>('[data-cambia]').forEach((b) => b.addEventListener('click', () => {
    const c = campo(b.dataset['cambia'] ?? '');
    c.value = String(Math.min(Number(c.max), Math.max(Number(c.min), (Number(c.value) || 0) + Number(b.dataset['suma']))));
    c.dispatchEvent(new Event('input', { bubbles: true }));
  }, { signal }));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const error = falta(r.paso);
    if (error) { aviso.textContent = error; return; }
    if (r.paso < 2) { ver(r.paso + 1); return; }
    const malo = validarDatos(form);
    if (malo) { malo.focus(); return; }
    terminar();
  }, { signal });
  uno<HTMLElement>('[data-atras]').addEventListener('click', () => ver(Math.max(0, r.paso - 1)), { signal });
  uno<HTMLElement>('[data-editar]').addEventListener('click', () => ver(0), { signal });
  todos<HTMLButtonElement>('[data-ir]').forEach((b, i) => b.addEventListener('click', () => ver(i), { signal }));

  raiz.hidden = false;
  ver(Math.min(r.paso, alcanzable()), false);
}
