// Valida cliente/catalogo.csv antes de publicar: columnas, duplicados, precios, especies, imágenes y relacionados.
// Uso: npm run catalogo:validar
import { readFileSync, existsSync } from 'node:fs';
const texto = readFileSync('cliente/catalogo.csv', 'utf8').replace(/^﻿/, '');
const config = readFileSync('cliente/tienda.config.ts', 'utf8');
const especies = [...config.matchAll(/clave: '([a-z0-9-]+)', nombre:/g)].map((m) => m[1]);
const lineas = texto.split(/\r?\n/).filter((l) => l.trim());
const cab = lineas[0].split(';');
const obligatorias = ['sku', 'activo', 'destacado', 'fecha_alta', 'especie', 'gama', 'nombre', 'formato_kg', 'precio', 'disponibilidad', 'etapa', 'descripcion_corta', 'descripcion', 'imagen', 'imagen_definitiva', 'imagenes_extra', 'composicion', 'componentes_analiticos', 'modo_empleo', 'documentacion_url', 'relacionados'];
const errores = [], avisos = [];
for (const c of obligatorias) if (!cab.includes(c)) errores.push(`Falta la columna «${c}»`);
const filas = lineas.slice(1).map((l, i) => { const v = l.split(';'); return { n: i + 2, ...Object.fromEntries(cab.map((c, j) => [c, (v[j] ?? '').trim()])) }; });
const skus = new Set();
for (const f of filas) {
  const pre = `Fila ${f.n} (${f.sku || 'sin SKU'})`;
  if (!f.sku) errores.push(`${pre}: falta el SKU`);
  if (skus.has(f.sku)) errores.push(`${pre}: SKU duplicado`); skus.add(f.sku);
  if (!especies.includes(f.especie)) errores.push(`${pre}: especie «${f.especie}» no está en las categorías de tienda.config.ts (${especies.join(', ')})`);
  if (!/^\d+([.,]\d{1,2})?$/.test(f.precio)) errores.push(`${pre}: precio «${f.precio}» no válido (usa 13,90)`);
  if (!/^\d+([.,]\d+)?$/.test(f.formato_kg)) errores.push(`${pre}: formato_kg «${f.formato_kg}» no válido`);
  if (!['en_stock', 'bajo_pedido', 'agotado'].includes(f.disponibilidad)) errores.push(`${pre}: disponibilidad debe ser en_stock, bajo_pedido o agotado`);
  if (!['si', 'no'].includes(f.activo) || !['si', 'no'].includes(f.destacado)) errores.push(`${pre}: activo y destacado deben ser «si» o «no»`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.fecha_alta)) errores.push(`${pre}: fecha_alta debe ser AAAA-MM-DD`);
  for (const w of [320, 640, 1000]) if (!existsSync(`public/img/productos/${f.imagen}-${w}.webp`)) errores.push(`${pre}: falta la imagen public/img/productos/${f.imagen}-${w}.webp`);
  if (f.imagen_definitiva !== 'si') avisos.push(`${pre}: imagen provisional (imagen_definitiva = no)`);
  for (const k of ['composicion', 'componentes_analiticos', 'modo_empleo']) if (!f[k]) avisos.push(`${pre}: «${k}» vacío → se mostrará «Información técnica pendiente de incorporar»`);
}
for (const f of filas) for (const r of (f.relacionados || '').split('|').filter(Boolean)) {
  if (!skus.has(r)) errores.push(`Fila ${f.n}: relacionado «${r}» no existe`);
  else if (filas.find((x) => x.sku === r).especie !== f.especie) errores.push(`Fila ${f.n}: relacionado «${r}» es de otra especie (no se permiten recomendaciones cruzadas entre especies)`);
}
const activos = filas.filter((f) => f.activo === 'si').length;
if (activos > 50) avisos.push(`${activos} referencias activas: el paquete estándar incluye hasta 50`);
console.log(`Catálogo: ${filas.length} referencias (${activos} activas).`);
if (avisos.length) console.log(`\nAvisos (${avisos.length}):\n- ` + [...new Set(avisos)].slice(0, 40).join('\n- '));
if (errores.length) { console.error(`\nErrores (${errores.length}):\n- ` + errores.join('\n- ')); process.exit(1); }
console.log('\nSin errores.');
