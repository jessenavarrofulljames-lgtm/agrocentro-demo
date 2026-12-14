import csvTexto from '../../cliente/catalogo.csv?raw';
import { leerCsv } from './csv';
import { tienda } from '../../cliente/tienda.config';
import { promociones, type Promocion } from '../../cliente/promociones';
import { precioActual, hoyISO, promoVigente, incluye, type ProductoLigero } from './precios';

export type Producto = {
  sku: string; slug: string; activo: boolean; fechaAlta: string;
  especie: string; gama: string; nombre: string; nombreCompleto: string; kg: number; precio: number; precioVisible: boolean;
  disponibilidad: 'en_stock' | 'bajo_pedido' | 'agotado'; etapa: string; tipoProducto: string;
  descripcionCorta: string; descripcion: string; caracteristicas: string;
  imagen: string; imagenEstado: 'definitiva' | 'provisional' | 'gama'; imagenesExtra: string[];
  composicion: string; componentes: string; aditivos: string; modoEmpleo: string; fichaPdf: string; relacionados: string[];
};

const slugify = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const num = (s: string) => Number(String(s).replace(/\./g, '').replace(',', '.'));

/** Categorías activas (las que tienen activa: false en la configuración no generan páginas ni productos). */
export const categorias = tienda.categorias.filter((c) => c.activa !== false);

export const productos: Producto[] = leerCsv(csvTexto)
  .map((f) => {
    const kg = num(f.formato_kg);
    return {
      sku: f.sku, activo: f.activo !== 'no', fechaAlta: f.fecha_alta,
      especie: f.especie, gama: f.gama, nombre: f.nombre, nombreCompleto: `${f.gama} ${f.nombre}`,
      slug: slugify(`${f.gama} ${f.nombre} ${f.formato_kg} kg`), kg, precio: num(f.precio) || 0, precioVisible: f.precio_visible !== 'no' && !!f.precio,
      disponibilidad: (f.disponibilidad || 'en_stock') as Producto['disponibilidad'], etapa: f.etapa, tipoProducto: f.tipo_producto || '',
      descripcionCorta: f.descripcion_corta, descripcion: f.descripcion, caracteristicas: f.caracteristicas || '',
      imagen: f.imagen, imagenEstado: (f.imagen_estado || 'definitiva') as Producto['imagenEstado'],
      imagenesExtra: f.imagenes_extra ? f.imagenes_extra.split('|') : [],
      composicion: f.composicion, componentes: f.componentes_analiticos, aditivos: f.aditivos || '', modoEmpleo: f.modo_empleo, fichaPdf: f.ficha_pdf || '',
      relacionados: f.relacionados ? f.relacionados.split('|') : [],
    };
  })
  .filter((p) => p.activo && categorias.some((c) => c.clave === p.especie));

export const porSku = Object.fromEntries(productos.map((p) => [p.sku, p]));
export const categoria = (clave: string) => categorias.find((c) => c.clave === clave)!;
export const disponibilidadTxt = { en_stock: 'Disponible en tienda', bajo_pedido: 'Bajo pedido', agotado: 'No disponible temporalmente' } as const;
export const marcas = [...new Set(productos.map((p) => p.gama))];

/** Productos destacados del inicio: lista de SKU en tienda.config.ts (inicio → destacados). */
export const destacados = (tienda.destacados ?? []).map((s) => porSku[s]).filter(Boolean);

export const promosActivas = promociones.filter((p) => p.activa);
/** Promociones dentro de fechas al construir la web (el navegador vuelve a comprobarlo cada día). */
export const promosVigentes = promosActivas.filter((p) => promoVigente(p, hoyISO()));
export const precioDe = (p: Producto) => precioActual(p.sku, p.precio, promosVigentes);
export const promosDeProducto = (p: Producto) => promosVigentes.filter((pr) => pr.precios?.[p.sku] !== undefined || (pr.tipo === 'volumen' && incluye(pr, p)));
export const productosDePromo = (pr: Promocion) => productos.filter((p) => pr.precios?.[p.sku] !== undefined || (pr.tipo === 'volumen' && incluye(pr, p)));

/** Imágenes de producto: <clave>.webp (1000 px), <clave>-640.webp y <clave>-320.webp. */
export const imgSaco = (clave: string, w: 320 | 640 | 1000 = 640) => (w === 1000 ? `/img/productos/${clave}.webp` : `/img/productos/${clave}-${w}.webp`);
/** Versión recortada sin fondo (para colocar sobre fotografías, como en la cabecera del inicio). */
export const imgSacoTransparente = (clave: string, w: 320 | 640 = 320) => `/img/productos/${clave}-transparente-${w}.webp`;
export const urlProducto = (p: Producto) => `/productos/${p.slug}/`;

/** Datos mínimos que necesita el navegador (carrito, buscador, repetir pedido). */
export const datosCliente = {
  productos: Object.fromEntries(productos.map((p): [string, ProductoLigero] => [p.sku, { sku: p.sku, slug: p.slug, nombre: p.nombre, gama: p.gama, kg: p.kg, precio: p.precio, img: p.imagen, especie: p.especie, disp: p.disponibilidad, pv: p.precioVisible }])),
  promos: promosActivas.map(({ id, titulo, desde, hasta, tipo, precios, skus, gamas, excluidos, minUnidades, descuentoPct, acumulable, textoDescuento, grupo }) => ({ id, titulo, desde, hasta, tipo, precios, skus, gamas, excluidos, minUnidades, descuentoPct, acumulable, textoDescuento, grupo })),
  config: {
    entorno: tienda.entorno, whatsapp: tienda.contacto.whatsapp, mensajes: tienda.mensajes, nombre: tienda.nombre,
    especies: Object.fromEntries(categorias.map((c) => [c.clave, c.nombre.toLowerCase()])),
  },
};

/** Productos relacionados (3 o 4): primero los indicados en el CSV, después de la misma gama y de la misma especie. Nunca de otra especie. */
export function relacionadosDe(p: Producto, max = 4) {
  const lista: Producto[] = [];
  const add = (x?: Producto) => { if (x && x.sku !== p.sku && x.especie === p.especie && !lista.includes(x) && lista.length < max) lista.push(x); };
  p.relacionados.forEach((s) => add(porSku[s]));
  productos.filter((x) => x.gama === p.gama).forEach(add);
  productos.filter((x) => x.especie === p.especie).forEach(add);
  return lista;
}
