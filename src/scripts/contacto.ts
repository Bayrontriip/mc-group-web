import { legible, type Fila } from '../data/solicitud';
import { crearCalendario } from './calendario';
import { marcar, mostrarEnvio, validarDatos } from './envio';

/** Consulta o cita. Se envía desde el WhatsApp o correo de la persona; aquí no se guarda nada. */
export function iniciar(raiz: HTMLElement, signal: AbortSignal): void {
  const uno = <T extends Element>(s: string): T => raiz.querySelector<T>(s)!;
  const form = uno<HTMLFormElement>('[data-form]');
  const envio = uno<HTMLElement>('[data-envio]');
  const motivo = uno<HTMLSelectElement>('#motivo');
  const mensaje = uno<HTMLTextAreaElement>('#mensaje');
  let dia = '';
  const pedido = new URLSearchParams(location.search).get('motivo');
  if (pedido && [...motivo.options].some((o) => o.value === pedido)) motivo.value = pedido;

  crearCalendario(uno<HTMLElement>('[data-calendario]'), {
    rango: false, valor: { desde: '', hasta: '' }, signal,
    alCambiar: (v) => { dia = v.desde; uno<HTMLElement>('[data-propuesta]').textContent = `Propones: ${legible(dia)}. MC Group confirma la hora.`; },
  });
  const validarMensaje = (): boolean => marcar(mensaje, mensaje.value.trim() ? '' : 'Cuéntanos en qué te podemos ayudar.');
  form.addEventListener('input', (e) => {
    const c = e.target as HTMLElement;
    if (c.getAttribute('aria-invalid') !== 'true') return;
    if (c === mensaje) validarMensaje(); else validarDatos(form);
  }, { signal });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bien = validarMensaje();
    const malo = validarDatos(form);
    if (!bien || malo) { (bien ? malo : mensaje)?.focus(); return; }
    const f = new FormData(form);
    const t = (n: string): string => String(f.get(n) ?? '').trim();
    const cita = dia && uno<HTMLDetailsElement>('[data-agenda]').open;
    const filas: Fila[] = [
      ['Motivo', motivo.selectedOptions[0]?.textContent ?? ''], ['Mensaje', t('mensaje')], ['Conversar el', cita ? `${legible(dia)}, ${t('horario').toLowerCase()}` : ''],
      ['Nombre', t('nombre')], ['Empresa', t('organizacion')], ['Responder por', t('medio')], ['Teléfono', t('telefono')], ['Correo', t('correo')],
    ];
    form.hidden = true;
    scrollTo({ top: 0, behavior: 'instant' });
    mostrarEnvio(envio, { asunto: cita ? 'Conversación con MC Group' : 'Consulta a MC Group', saludo: 'Hola MC Group:', filas: filas.filter(([, v]) => v), ...(cita ? { desde: dia } : {}) });
  }, { signal });
  uno<HTMLElement>('[data-editar]').addEventListener('click', () => { envio.hidden = true; form.hidden = false; mensaje.focus(); }, { signal });
  raiz.hidden = false;
}
