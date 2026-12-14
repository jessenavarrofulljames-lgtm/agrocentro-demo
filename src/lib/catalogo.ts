import csvTexto from '../../cliente/catalogo.csv?raw';
import { leerCsv } from './csv';
import { tienda } from '../../cliente/tienda.config';
import { promociones } from '../../cliente/promociones';
import { precioActual, hoyISO, promoVigente, type ProductoLigero } from './precios';

export type Producto = {
  sku: string; slug: string; activo: boolean; destacado: boolean; fechaAlta: string;
  especie: string; gama: string; nombre: string; nombreCompleto: string; kg: number; precio: number;
  disponibilidad: 'en_stock' | 'bajo_pedido' | 'agotado'; etapa: string;
  descripcionCorta: string; descripcion: string; imagen: string; imagenDefinitiva: boolean; imagenesExtra: string[];
  composicion: string; componentes: string; modoEmpleo: string; documentacion: string; relacionados: string[];
};

const slugify = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const num = (s: string) => Number(String(s).replace(/\./g, '').replace(',', '.'));

export const productos: Producto[] = leerCsv(csvTexto)
  .map((f) => {
    const kg = num(f.formato_kg);
    return {
      sku: f.sku, activo: f.activo !== 'no', destacado: f.destacado === 'si', fechaAlta: f.fecha_alta,
      especie: f.especie, gama: f.gama, nombre: f.nombre, nombreCompleto: `${f.gama} ${f.nombre}`,
      slug: slugify(`${f.gama} ${f.nombre} ${f.formato_kg} kg`), kg, precio: num(f.precio),
      disponibilidad: (f.disponibilidad || 'en_stock') as Producto['disponibilidad'], etapa: f.etapa,
      descripcionCorta: f.descripcion_corta, descripcion: f.descripcion, imagen: f.imagen, imagenDefinitiva: f.imagen_definitiva === 'si',
      imagenesExtra: f.imagenes_extra ? f.imagenes_extra.split('|') : [],
      composicion: f.composicion, componentes: f.componentes_analiticos, modoEmpleo: f.modo_empleo, documentacion: f.documentacion_url,
      relacionados: f.relacionados ? f.relacionados.split('|') : [],
    };
  })
  .filter((p) => p.activo && tienda.categorias.some((c) => c.clave === p.especie));

export const porSku = Object.fromEntries(productos.map((p) => [p.sku, p]));
export const categoria = (clave: string) => tienda.categorias.find((c) => c.clave === clave)!;
export const disponibilidadTxt = { en_stock: 'Disponible en tienda', bajo_pedido: 'Bajo pedido', agotado: 'Agotado temporalmente' } as const;

export const promosActivas = promociones.filter((p) => p.activa);
/** Promociones dentro de fechas en el momento de construir la web (el navegador vuelve a comprobarlo). */
export const promosVigentes = promosActivas.filter((p) => promoVigente(p, hoyISO()));
export const precioDe = (p: Producto) => precioActual(p.sku, p.precio, promosVigentes);
export const promosDeProducto = (p: Producto) => promosVigentes.filter((pr) => pr.precios?.[p.sku] !== undefined || pr.skus?.includes(p.sku));

export const imgSaco = (clave: string, w: 320 | 640 | 1000 = 640) => `/img/productos/${clave}-${w}.webp`;
export const urlProducto = (p: Producto) => `/productos/${p.slug}/`;

/** Datos mínimos que necesita el navegador (carrito, buscador). */
export const datosCliente = {
  productos: Object.fromEntries(productos.map((p): [string, ProductoLigero] => [p.sku, { sku: p.sku, slug: p.slug, nombre: p.nombre, gama: p.gama, kg: p.kg, precio: p.precio, img: p.imagen, especie: p.especie, disp: p.disponibilidad }])),
  promos: promosActivas.map(({ id, titulo, desde, hasta, tipo, precios, skus, minUnidades, descuentoPct }) => ({ id, titulo, desde, hasta, tipo, precios, skus, minUnidades, descuentoPct })),
  config: {
    entorno: tienda.entorno, whatsapp: tienda.contacto.whatsapp, mensajes: tienda.mensajes, nombre: tienda.nombre,
    especies: Object.fromEntries(tienda.categorias.map((c) => [c.clave, c.nombre.toLowerCase()])),
  },
};

/** Productos complementarios: misma especie, otra etapa; nunca de otra especie. */
export function relacionadosDe(p: Producto) {
  const explicitos = p.relacionados.map((s) => porSku[s]).filter(Boolean);
  const mismaGama = productos.filter((x) => x.gama === p.gama && x.sku !== p.sku && !explicitos.includes(x));
  return { explicitos, mismaGama, destacadosCategoria: productos.filter((x) => x.especie === p.especie && x.destacado && x.sku !== p.sku) };
}
