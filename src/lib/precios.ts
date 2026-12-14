/** Lógica de precios compartida entre el servidor (páginas) y el navegador (carrito). */
export type ProductoLigero = { sku: string; slug: string; nombre: string; gama: string; kg: number; precio: number; img: string; especie: string; disp: string };
export type PromoLigera = { id: string; titulo: string; desde: string; hasta: string; tipo: string; precios?: Record<string, number>; skus?: string[]; minUnidades?: number; descuentoPct?: number };
export type Linea = { sku: string; cantidad: number };

export const hoyISO = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
};
export const promoVigente = (p: PromoLigera, hoy = hoyISO()) => p.desde <= hoy && hoy <= p.hasta;
export const redondear = (n: number) => Math.round(Number((n * 100).toFixed(6))) / 100;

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
      const { precio, anterior } = precioActual(l.sku, p.precio, promos, hoy);
      return { ...l, producto: p, precio, anterior, importe: redondear(precio * l.cantidad) };
    });
  const subtotal = redondear(detalle.reduce((s, l) => s + l.importe, 0));
  const descuentos: { promo: PromoLigera; importe: number }[] = [];
  for (const p of promos) {
    if (p.tipo !== 'volumen' || !promoVigente(p, hoy) || !p.skus || !p.minUnidades || !p.descuentoPct) continue;
    const afectadas = detalle.filter((l) => p.skus!.includes(l.sku));
    const unidades = afectadas.reduce((s, l) => s + l.cantidad, 0);
    if (unidades >= p.minUnidades) {
      const base = afectadas.reduce((s, l) => s + l.importe, 0);
      descuentos.push({ promo: p, importe: Math.round((Math.round(base * 100) * p.descuentoPct) / 100) / 100 });
    }
  }
  const totalDescuentos = redondear(descuentos.reduce((s, d) => s + d.importe, 0));
  const unidades = detalle.reduce((s, l) => s + l.cantidad, 0);
  return { detalle, subtotal, descuentos, total: redondear(subtotal - totalDescuentos), unidades };
}

const fmt = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
export const euros = (n: number) => fmt.format(n).replace(/ /g, ' ');
export const kgTxt = (kg: number) => `${String(kg).replace('.', ',')} kg`;
export const precioKg = (precio: number, kg: number) => (kg > 0 ? `${euros(precio / kg)}/kg` : '');
