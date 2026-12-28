/** Datos generales del sitio. Es el único lugar donde se editan menú, marca y contacto. */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Convierte una ruta interna («/nosotros/») en una URL válida bajo la subruta de GitHub Pages. */
export const u = (ruta: string): string => `${BASE}${ruta.startsWith('/') ? ruta : `/${ruta}`}`;

/** Mientras sea demo, los buscadores no deben indexarla. Cambiar a `false` al lanzar el sitio oficial. */
export const ES_DEMO = true;

export const marca = {
  nombre: 'MC Group Chile',
  lema: 'Tu aliado en cada experiencia',
  descripcion: 'Operador turístico boutique y receptivo. Diseñamos experiencias a medida en Chile para personas y empresas.',
};

export const menu = [
  { texto: 'Experiencias', ruta: '/experiencias/' },
  { texto: 'Empresas', ruta: '/empresas/' },
  { texto: 'Cómo trabajamos', ruta: '/como-trabajamos/' },
  { texto: 'Nosotros', ruta: '/nosotros/' },
  { texto: 'Contacto', ruta: '/contacto/' },
];
export const menuSecundario = [
  { texto: 'Galería', ruta: '/galeria/' },
  { texto: 'Categorías de servicio', ruta: '/categorias/' },
];

/**
 * Canales reales de MC Group. Al completarlos, las reservas y consultas llegan directo.
 * - whatsapp: solo dígitos, con código de país y sin «+».
 * - correo: dirección completa.
 * - instagram: nombre de usuario, sin «@».
 */
export const contacto = { whatsapp: '', correo: '', instagram: '' };

export const canales: { nombre: string; texto: string; enlace: string }[] = [
  { nombre: 'WhatsApp', texto: 'WhatsApp', enlace: contacto.whatsapp && `https://wa.me/${contacto.whatsapp}` },
  { nombre: 'Correo', texto: contacto.correo, enlace: contacto.correo && `mailto:${contacto.correo}` },
  { nombre: 'Instagram', texto: 'Instagram', enlace: contacto.instagram && `https://www.instagram.com/${contacto.instagram}/` },
];
