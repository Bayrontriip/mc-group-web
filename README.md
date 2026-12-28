# Sitio web demo de MC Group Chile

Demo visual de 17 páginas, sin backend, hecha con [Astro](https://astro.build), TypeScript y GSAP.
Las reservas y consultas se envían desde el WhatsApp o el correo de cada visitante. El sitio no cobra, no guarda datos personales y no muestra disponibilidad: MC Group la confirma.

## Ejecutar en tu computador

Requiere Node 24.

```sh
npm install
npm run dev        # http://localhost:4321
npm run check      # revisa tipos
npm run build      # genera la carpeta dist
npm run preview    # abre la versión final
```

## Editar el contenido

| Qué quieres cambiar | Dónde |
| --- | --- |
| Menú, WhatsApp, correo e Instagram | `src/data/sitio.ts` |
| Pasos de la reserva | `src/pages/reservar.astro` |
| Texto del mensaje y evento de calendario | `src/data/solicitud.ts` |
| Experiencias | `src/content/experiencias.json` |
| Soluciones para empresas | `src/content/empresas.json` |
| Categorías de servicio | `src/content/categorias.json` |
| Galería | `src/content/galeria.json` |
| Colores, tipografías y espacios | `src/styles/base.css` |

- **Recibir las reservas de verdad:** en `sitio.ts`, completa `contacto` con el WhatsApp (solo dígitos, con código de país), el correo y el Instagram. Mientras estén vacíos, quien prueba la demo elige a quién enviar la solicitud.
- **Publicar una categoría:** agrega `descripcion` y cambia su estado a `confirmado`.
- **Cambiar una foto:** reemplaza el archivo en `src/assets` conservando el nombre. Si ya es propia, quita `"referencial": true`.
- **Color de una sección:** agrega la clase `naranjo`, `durazno` u `oscuro` y el mismo valor en `data-tono`; el avión cambia de color solo.
- **Ruta del avión:** se arma con los cruces `<RutaFranja />` de cada página, se une sola por los márgenes y termina en el elemento con `data-aterriza` (`src/scripts/ruta.ts`).
- **Fotos HD:** el sitio usa `src/assets/hd`. Son ampliaciones con IA (Real-ESRGAN, hecha en local) de los recortes del brandbook, con los rasgos de las caras y las estrellas tomados de la foto original. El detalle nuevo es estimado: si llega la foto original, reemplaza el archivo del mismo nombre. `torres-recorte` y `moai-recorte` no tienen fondo, y en `encuentro-sin-logo`, `globo` y `bodega` se ocultó el logo bordado. Los recortes de partida quedan solo en el computador de trabajo, fuera de Git.
- **Cambiar el logo:** reemplaza `logo-horizontal`, `logo-principal` y `logo-negativo` en `src/assets`. La cabecera y el pie los usan desde ahí.

## Publicar en GitHub Pages

1. Crea un repositorio y sube esta carpeta a la rama `main`.
2. En **Settings > Pages**, elige **GitHub Actions** como fuente.
3. El flujo `.github/workflows/deploy.yml` compila y publica. La dirección y la subruta se configuran solas.

Para usar un dominio propio, configúralo en **Settings > Pages > Custom domain**.

## Antes del lanzamiento oficial

- Cambiar `ES_DEMO` a `false` en `src/data/sitio.ts`: mientras sea `true`, los buscadores reciben `noindex`.
- Reemplazar las fotos por originales autorizadas.
- Completar los canales de contacto y agregar la política de privacidad.
- Opcional: conectar un sistema con disponibilidad y pagos en línea. Requiere backend.
- Actualizar o retirar la página «Sobre esta demo».
