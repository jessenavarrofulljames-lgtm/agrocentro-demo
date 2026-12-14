import { categorias } from '../lib/catalogo';
import { tienda } from '../../cliente/tienda.config';
import { productos } from '../lib/catalogo';
import { consejos } from '../../cliente/consejos';
export function GET() {
  const rutas = ['/', '/productos/', ...categorias.map((c) => `/${c.clave}/`), '/ofertas/', '/servicios/', '/consejos/', '/nosotros/', '/contacto/',
    ...productos.map((p) => `/productos/${p.slug}/`), ...consejos.map((a) => `/consejos/${a.slug}/`),
    '/condiciones-de-pedido/', '/aviso-legal/', '/privacidad/', '/cookies/'];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rutas.map((r) => `  <url><loc>${tienda.dominio}${r}</loc></url>`).join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
