// Comprobaciones antes de publicar. Con entorno 'produccion' falla si quedan datos de demostración.
// Uso: npm run build && npm run check
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const cfg = readFileSync('cliente/tienda.config.ts', 'utf8');
const entorno = (cfg.match(/entorno: '(\w+)'/) || [])[1];
const errores = [], avisos = [];
const html = [];
const recorrer = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) recorrer(p); else if (p.endsWith('.html')) html.push(p); } };
if (!existsSync('dist')) { console.error('Primero ejecuta npm run build'); process.exit(1); }
recorrer('dist');
// Marcas reales y terceros que nunca deben aparecer
const prohibidas = /\b(nanta|nutreco|camper|pavo|arion)\b/i;
for (const f of html) { const t = readFileSync(f, 'utf8').replace(/<[^>]+>/g, ' '); const m = t.match(prohibidas); if (m) errores.push(`${f}: aparece «${m[0]}»`); }
if (/#F32837/i.test(readFileSync('src/styles/global.css', 'utf8') + cfg)) errores.push('Se usa el rojo #F32837 (identidad de terceros)');
// Indexación
const robots = readFileSync('dist/robots.txt', 'utf8');
if (entorno !== 'produccion') {
  if (!robots.includes('Disallow: /')) errores.push('robots.txt no bloquea la indexación');
  const sinNoindex = html.filter((f) => !readFileSync(f, 'utf8').includes('noindex'));
  if (sinNoindex.length) errores.push(`Páginas sin noindex: ${sinNoindex.join(', ')}`);
  if (!readFileSync('public/_headers', 'utf8').includes('X-Robots-Tag: noindex')) errores.push('_headers sin X-Robots-Tag noindex');
} else {
  if (/ficticio|Villaejemplo|Calle del Ejemplo|00000/.test(cfg)) errores.push('tienda.config.ts conserva datos ficticios de la demo');
  if (/whatsapp: ''/.test(cfg)) errores.push('Falta el número de WhatsApp Business');
  if (/;(provisional|gama);/.test(readFileSync('cliente/catalogo.csv', 'utf8'))) avisos.push('Hay productos con imagen provisional o de gama (imagen_estado)');
  if (/ctaEnlace: 'https/.test(cfg)) errores.push('El pie conserva la llamada a la acción de AgroGrow (vaciar creditos.ctaEnlace)');
  if (/origen: 'muestra'/.test(readFileSync('cliente/resenas.ts', 'utf8'))) errores.push('cliente/resenas.ts tiene reseñas de muestra: poner origen \'google\' con reseñas reales copiadas con permiso, o vaciar la lista');
  if (/\[Texto de ejemplo\]/.test(html.map((f) => readFileSync(f, 'utf8')).join(''))) errores.push('Quedan textos de ejemplo en Quiénes somos');
  if (readFileSync('public/_headers', 'utf8').includes('X-Robots-Tag: noindex')) errores.push('_headers sigue bloqueando la indexación (quitar X-Robots-Tag)');
  if (readFileSync('cliente/promociones.ts', 'utf8').includes('FICTICIAS')) avisos.push('Revisa que las promociones sean reales y aprobadas por el cliente');
}
console.log(`Entorno: ${entorno}. ${html.length} páginas revisadas.`);
avisos.forEach((a) => console.log('Aviso: ' + a));
if (errores.length) { console.error('Errores:\n- ' + errores.join('\n- ')); process.exit(1); }
console.log('Sin errores.');
