import { tienda } from '../../cliente/tienda.config';
export function GET() {
  const cuerpo = tienda.entorno === 'produccion'
    ? `User-agent: *\nAllow: /\n\nSitemap: ${tienda.dominio}/sitemap.xml\n`
    : `# Entorno ${tienda.entorno}: no indexar\nUser-agent: *\nDisallow: /\n`;
  return new Response(cuerpo, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
