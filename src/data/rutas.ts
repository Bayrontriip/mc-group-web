/** Geometría de «la ruta»: la línea punteada que recorre el sitio. La usan el servidor y el navegador. */
export type Forma = 'cordillera' | 'vuelo' | 'desvio';
export type Lado = 'l' | 'r';
type Punto = [number, number];

/** Puntos normalizados (0–1) de izquierda a derecha. */
export const formas: Record<Forma, { puntos: Punto[]; radio: number }> = {
  cordillera: {
    puntos: [[0.05, 0.82], [0.13, 0.62], [0.17, 0.7], [0.29, 0.2], [0.34, 0.4], [0.38, 0.33], [0.47, 0.72], [0.56, 0.46], [0.6, 0.54], [0.7, 0.1], [0.76, 0.36], [0.8, 0.3], [0.9, 0.78], [0.96, 0.82]],
    radio: 10,
  },
  vuelo: {
    puntos: [[0.03, 0.62], [0.2, 0.3], [0.36, 0.72], [0.47, 0.98], [0.52, 0.55], [0.43, 0.3], [0.4, 0.75], [0.62, 0.86], [0.8, 0.2], [0.93, 0.35]],
    radio: 300,
  },
  desvio: {
    puntos: [[0.1, 0.7], [0.3, 0.3], [0.44, 0.85], [0.36, 0.95], [0.32, 0.6], [0.6, 0.1], [0.75, 0.6], [0.9, 0.4]],
    radio: 300,
  },
};

/** Une puntos con esquinas suavizadas. */
export function trazar(puntos: Punto[], radio: number): string {
  const n = (v: number) => Math.round(v * 10) / 10;
  const primero = puntos[0];
  if (!primero) return '';
  let d = `M${n(primero[0])} ${n(primero[1])}`;
  for (let i = 1; i < puntos.length - 1; i++) {
    const [px, py] = puntos[i - 1]!;
    const [x, y] = puntos[i]!;
    const [sx, sy] = puntos[i + 1]!;
    const a = Math.hypot(x - px, y - py) || 1;
    const b = Math.hypot(sx - x, sy - y) || 1;
    const ra = Math.min(radio, a / 2);
    const rb = Math.min(radio, b / 2);
    d += `L${n(x - ((x - px) / a) * ra)} ${n(y - ((y - py) / a) * ra)}Q${n(x)} ${n(y)} ${n(x + ((sx - x) / b) * rb)} ${n(y + ((sy - y) / b) * rb)}`;
  }
  const fin = puntos[puntos.length - 1]!;
  return `${d}L${n(fin[0])} ${n(fin[1])}`;
}

/** Trazo de un cruce: entra por un margen y sale por el opuesto. El primero de la página despega desde adentro. */
export function franja(forma: Forma, w: number, h: number, desde: Lado, margen: number, despega = false): string {
  const { puntos, radio } = formas[forma];
  const ancho = w - margen * 2;
  const lista: Punto[] = [...(despega ? [] : [[margen, 0], [margen, h * 0.3]] as Punto[]), ...puntos.map(([x, y]): Punto => [margen + x * ancho, y * h]), [w - margen, h * 0.88], [w - margen, h]];
  return trazar(desde === 'l' ? lista : lista.map(([x, y]): Punto => [w - x, y]), radio);
}
