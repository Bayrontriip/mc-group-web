import { calendario, copiar, enlaceCorreo, enlaceWhatsapp, enTexto, type Solicitud } from '../data/solicitud';

/** Rellena el panel final. La persona envía desde su propio WhatsApp o correo. */
export function mostrarEnvio(raiz: HTMLElement, s: Solicitud): void {
  const uno = <T extends Element>(q: string): T => raiz.querySelector<T>(q)!;
  const estado = uno<HTMLElement>('[data-estado]');
  estado.textContent = '';
  uno<HTMLElement>('dl').replaceChildren(...s.filas.map(([n, v]) => {
    const fila = document.createElement('div');
    const dt = document.createElement('dt'); const dd = document.createElement('dd');
    dt.textContent = n; dd.textContent = v; fila.append(dt, dd);
    return fila;
  }));
  const wa = uno<HTMLAnchorElement>('[data-whatsapp]'); const correo = uno<HTMLAnchorElement>('[data-correo]');
  wa.href = enlaceWhatsapp(s); correo.href = enlaceCorreo(s);
  wa.onclick = () => { estado.textContent = 'Abrimos WhatsApp con tu solicitud escrita. Llega cuando presionas enviar allí.'; };
  correo.onclick = () => { estado.textContent = 'Abrimos tu correo con la solicitud escrita. Llega cuando presionas enviar allí.'; };
  uno<HTMLButtonElement>('[data-copiar]').onclick = () => {
    void copiar(enTexto(s)).then((ok) => { estado.textContent = ok ? 'Solicitud copiada.' : 'No se pudo copiar. Selecciona el resumen y cópialo.'; });
  };
  const ics = uno<HTMLButtonElement>('[data-ics]');
  ics.hidden = !s.desde;
  ics.onclick = () => {
    const texto = calendario(s);
    if (!texto) return;
    const url = URL.createObjectURL(new Blob([texto], { type: 'text/calendar;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'solicitud-mc-group.ics'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    estado.textContent = 'Descargamos el evento, marcado como «por confirmar».';
  };
  raiz.hidden = false;
  uno<HTMLElement>('h2').focus();
}

/** Validación compartida de campos: mensaje visible y asociado. */
export function marcar(campo: HTMLElement, texto: string): boolean {
  const e = document.getElementById(`e-${campo.id}`);
  if (e) e.textContent = texto;
  campo.setAttribute('aria-invalid', String(Boolean(texto)));
  return !texto;
}
/** Nombre obligatorio y al menos un medio válido para responder. Devuelve el primer campo con error. */
export function validarDatos(form: HTMLFormElement): HTMLElement | undefined {
  const c = (n: string): HTMLInputElement => form.querySelector<HTMLInputElement>(`#${n}`)!;
  const nombre = c('nombre'); const correo = c('correo'); const telefono = c('telefono');
  const medio = form.querySelector<HTMLInputElement>('[name="medio"]:checked')?.value;
  const digitos = telefono.value.replace(/\D/g, '').length;
  const pideCorreo = medio === 'Correo';
  const malos = [
    marcar(nombre, nombre.value.trim() ? '' : 'Escribe tu nombre.') ? undefined : nombre,
    marcar(correo, !correo.value.trim() ? (pideCorreo ? 'Escribe tu correo para poder responderte.' : '') : correo.checkValidity() ? '' : 'Revisa el correo: debe tener la forma nombre@dominio.cl.') ? undefined : correo,
    marcar(telefono, !digitos ? (pideCorreo ? '' : 'Escribe tu teléfono para poder responderte.') : digitos >= 8 && digitos <= 15 ? '' : 'Revisa el teléfono: incluye todos los dígitos.') ? undefined : telefono,
  ];
  return malos.find(Boolean);
}
