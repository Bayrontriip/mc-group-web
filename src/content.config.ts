import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

const estado = z.enum(['confirmado', 'por-confirmar']);

const experiencias = defineCollection({
  loader: file('src/content/experiencias.json'),
  schema: ({ image }) => z.object({
    orden: z.number(),
    titulo: z.string(),
    grupos: z.array(z.string()),
    galeria: z.string(),
    resumen: z.string(),
    frase: z.string(),
    vive: z.array(z.string()),
    paraQuien: z.string(),
    personaliza: z.string(),
    foto: image().optional(),
    alt: z.string().optional(),
    referencial: z.boolean().default(false),
    estado,
  }),
});

const empresas = defineCollection({
  loader: file('src/content/empresas.json'),
  schema: ({ image }) => z.object({
    orden: z.number(),
    titulo: z.string(),
    idea: z.string(),
    texto: z.string(),
    preguntas: z.array(z.string()),
    foto: image().optional(),
    alt: z.string().optional(),
    pos: z.string().optional(),
    referencial: z.boolean().default(false),
    estado,
  }),
});

const categorias = defineCollection({
  loader: file('src/content/categorias.json'),
  schema: z.object({ orden: z.number(), nombre: z.string(), icono: z.enum(['estandar', 'superior', 'deluxe', 'eco', 'eventos', 'founders']), descripcion: z.string().optional(), estado }),
});

const galeria = defineCollection({
  loader: file('src/content/galeria.json'),
  schema: ({ image }) => z.object({ orden: z.number(), foto: image(), alt: z.string(), pie: z.string(), grupos: z.array(z.string()), pos: z.string().optional(), referencial: z.boolean().default(false) }),
});

export const collections = { experiencias, empresas, categorias, galeria };
