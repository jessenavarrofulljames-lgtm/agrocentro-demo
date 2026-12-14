/** Lógica de precios compartida entre el servidor (páginas) y el navegador (carrito). */
export type ProductoLigero = {
  sku: string; slug: string; nombre: string; gama: string; kg: number; precio: number; img: string; especie: string; disp: string;
  /** false = «Consultar precio»: el importe no se muestra y queda pendiente de valoración. */
  pv: boolean;
};
export type PromoLigera = {
  id: string; titulo: string; desde: string; hasta: string; tipo: string;
  precios?: Record<string, number>; skus?: string[]; gamas?: string[]; excluidos?: string[];
  minUnidades?: number; descuentoPct?: number; acumulable?: boolean; textoDescuento?: string; grupo?: string;
};
export type Linea = { sku: string; cantidad: number };

export const hoyISO = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
};
export const promoVigente = (p: Pick<PromoLigera, 'desde' | 'hasta'>, hoy = hoyISO()) => p.desde <= hoy && hoy <= p.hasta;
export const redondear = (n: number) => Math.round(Number((n * 100).toFixed(6))) / 100;
/** Descuento en % calculado en céntimos para evitar errores de coma flotante (47,70 × 5 % = 2,39). */
export const pct = (base: number, p: number) => Math.round((Math.round(base * 100) * p) / 100) / 100;

/** ¿La promoción de volumen incluye este producto? Por SKU, o por marca/gama menos los excluidos. */
export const incluye = (promo: PromoLigera, p: Pick<ProductoLigero, 'sku' | 'gama'>) =>
  !promo.excluidos?.includes(p.sku) && (!!promo.skus?.includes(p.sku) || !!promo.gamas?.includes(p.gama));

export function precioActual(sku: string, base: number, promos: PromoLigera[], hoy = hoyISO()) {
  let precio = base, promo: PromoLigera | null = null;
  for (const p of promos) {
    if (p.tipo !== 'precio' || !promoVigente(p, hoy)) continue;
    const v = p.precios?.[sku];
    if (typeof v === 'number' && v < precio) { precio = v; promo = p; }
  }
  return { precio, anterior: promo ? base : null, promo };
}

export function calcularPedido(lineas: Linea[], productos: Record<string, ProductoLigero>, promos: PromoLigera[], hoy = hoyISO()) {
  const detalle = lineas
    .filter((l) => productos[l.sku] && l.cantidad > 0)
    .map((l) => {
      const p = productos[l.sku];
      const { precio, anterior, promo } = precioActual(l.sku, p.precio, promos, hoy);
      const pendiente = !p.pv;
      return { ...l, producto: p, precio: pendiente ? null : precio, anterior: pendiente ? null : anterior, promo: pendiente ? null : promo, pendiente, importe: pendiente ? null : redondear(precio * l.cantidad) };
    });
  const conPrecio = detalle.filter((l) => !l.pendiente);
  const subtotal = redondear(conPrecio.reduce((s, l) => s + (l.importe ?? 0), 0));
  const descuentos: { promo: PromoLigera; importe: number; texto: string }[] = [];
  const sugerencias: { promo: PromoLigera; faltan: number }[] = [];
  for (const p of promos) {
    if (p.tipo !== 'volumen' || !promoVigente(p, hoy) || !p.minUnidades || !p.descuentoPct) continue;
    // Si la promoción no es acumulable, no cuentan las líneas que ya tienen un precio promocional.
    const afectadas = conPrecio.filter((l) => incluye(p, l.producto) && (p.acumulable !== false || !l.anterior));
    const unidades = afectadas.reduce((s, l) => s + l.cantidad, 0);
    if (unidades >= p.minUnidades) {
      const base = afectadas.reduce((s, l) => s + (l.importe ?? 0), 0);
      descuentos.push({ promo: p, importe: pct(base, p.descuentoPct), texto: p.textoDescuento || p.titulo });
    } else if (unidades > 0) sugerencias.push({ promo: p, faltan: p.minUnidades - unidades });
  }
  const totalDescuentos = redondear(descuentos.reduce((s, d) => s + d.importe, 0));
  const unidades = detalle.reduce((s, l) => s + l.cantidad, 0);
  const pendientes = detalle.filter((l) => l.pendiente);
  return { detalle, subtotal, descuentos, sugerencias, total: redondear(subtotal - totalDescuentos), unidades, pendientes: pendientes.length, completo: pendientes.length === 0 };
}

const fmt = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
export const euros = (n: number) => fmt.format(n).replace(/ /g, ' ');
export const kgTxt = (kg: number) => `${String(kg).replace('.', ',')} kg`;
export const precioKg = (precio: number, kg: number) => (kg > 0 ? `${euros(precio / kg)}/kg` : '');
/** Texto de venta incremental: «Añade 1 saco más de AviFeed y consigue un 5 % de descuento». */
export const textoSugerencia = (s: { promo: PromoLigera; faltan: number }) =>
  `Añade ${s.faltan} ${s.faltan === 1 ? 'saco más' : 'sacos más'} de ${s.promo.grupo || s.promo.titulo} y consigue un ${s.promo.descuentoPct} % de descuento.`;
