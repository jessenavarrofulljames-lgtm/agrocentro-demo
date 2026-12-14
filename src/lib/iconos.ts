import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const base = join(process.cwd(), 'node_modules/@phosphor-icons/core/assets/');
const cache = new Map<string, string>();
/** Devuelve el SVG de Phosphor Icons (licencia MIT) listo para incrustar. */
export function icono(nombre: string, peso: 'regular' | 'bold' | 'fill' = 'regular') {
  const k = `${peso}/${nombre}`;
  if (!cache.has(k)) {
    const file = peso === 'regular' ? `${nombre}.svg` : `${nombre}-${peso}.svg`;
    cache.set(k, readFileSync(`${base}${peso}/${file}`, 'utf8'));
  }
  return cache.get(k)!.replace('<svg ', '<svg aria-hidden="true" focusable="false" ');
}
