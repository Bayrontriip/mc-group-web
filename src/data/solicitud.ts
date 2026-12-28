/** Lógica común de reservas y agenda: fechas, mensaje, canales y calendario. Nada pasa por un servidor. */
import { contacto } from './sitio';

export type Fila = [nombre: string, valor: string];
export type Solicitud = { asunto: string; saludo: string; filas: Fila[]; desde?: string; hasta?: string };

const dos = (n: number): string => String(n).padStart(2, '0');
export const aIso = (d: Date): string => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
/** Interpreta «2027-01-05» como fecha local, sin corrimientos de huso horario. */
export const deIso = (s: string): Date => { const [a, m, d] = s.split('-').map(Number); return new Date(a!, m! - 1, d!); };
export const sumar = (s: string, dias: number): string => { const d = deIso(s); d.setDate(d.getDate() + dias); return aIso(d); };
export const manana = (): string => sumar(aIso(new Date()), 1);
export const esFecha = (s: string | null): s is string => Boolean(s && /^\d{4}-\d{2}-\d{2}$/.test(s) && aIso(deIso(s)) === s);
export const legible = (s: string): string => new Intl.DateTimeFormat('es-CL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(deIso(s));
export const corta = (s: string): string => new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'short', year: 'numeric' }).format(deIso(s));

export const enTexto = (s: Solicitud): string => [s.saludo, '', ...s.filas.map(([n, v]) => `${n}: ${v}`)].join('\n');

/** Sin número configurado, WhatsApp pide elegir el chat. */
export const enlaceWhatsapp = (s: Solicitud): string => `https://wa.me/${contacto.whatsapp}?text=${encodeURIComponent(enTexto(s))}`;
export const enlaceCorreo = (s: Solicitud): string => `mailto:${contacto.correo}?subject=${encodeURIComponent(s.asunto)}&body=${encodeURIComponent(enTexto(s))}`;

/** Evento de día completo, marcado como tentativo hasta que MC Group confirme. */
export function calendario(s: Solicitud): string | undefined {
  if (!s.desde) return undefined;
  const limpiar = (t: string): string => t.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');
  const plano = (f: string): string => f.replaceAll('-', '');
  const codificador = new TextEncoder();
  // El estándar limita cada línea a 75 bytes.
  const plegar = (l: string): string => {
    let salida = ''; let largo = 0;
    for (const c of l) {
      const n = codificador.encode(c).length;
      if (largo + n > 73) { salida += '\r\n '; largo = 1; }
      salida += c; largo += n;
    }
    return salida;
  };
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MC Group Chile//Solicitudes//ES', 'BEGIN:VEVENT',
    `UID:${crypto.randomUUID()}`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART;VALUE=DATE:${plano(s.desde)}`, `DTEND;VALUE=DATE:${plano(sumar(s.hasta || s.desde, 1))}`,
    `SUMMARY:${limpiar(`${s.asunto} (por confirmar)`)}`, `DESCRIPTION:${limpiar(enTexto(s))}`,
    'STATUS:TENTATIVE', 'END:VEVENT', 'END:VCALENDAR',
  ].map(plegar).join('\r\n');
}

export async function copiar(texto: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(texto); return true; } catch { return false; }
}
