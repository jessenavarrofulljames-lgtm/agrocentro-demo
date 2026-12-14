// Valida cliente/catalogo.csv y las promociones antes de publicar: columnas, duplicados, precios, especies, imágenes,
// fichas PDF, relacionados y promociones que apunten a referencias que ya no existen.
// Uso: npm run catalogo:validar
import { readFileSync, existsSync } from 'node:fs';
const texto = readFileSync('cliente/catalogo.csv', 'utf8').replace(/^﻿/, '');
const config = readFileSync('cliente/tienda.config.ts', 'utf8');
const promos = readFileSync('cliente/promociones.ts', 'utf8');
const especies = [...config.matchAll(/\{ clave: '([a-z0-9-]+)', activa: (true|false)/g)].map((m) => m[1]);
const lineas = texto.split(/\r?\n/).filter((l) => l.trim());
const cab = lineas[0].split(';');
const obligatorias = ['sku', 'activo', 'fecha_alta', 'especie', 'gama', 'nombre', 'formato_kg', 'precio', 'precio_visible', 'disponibilidad', 'etapa', 'tipo_producto',
  'descripcion_corta', 'descripcion', 'caracteristicas', 'imagen', 'imagen_estado', 'imagenes_extra', 'composicion', 'componentes_analiticos', 'aditivos', 'modo_empleo', 'ficha_pdf', 'relacionados'];
const errores = [], avisos = [];
for (const c of obligatorias) if (!cab.includes(c)) errores.push(`Falta la columna «${c}»`);
const filas = lineas.slice(1).map((l, i) => {
  const v = l.split(';');
  if (v.length !== cab.length) errores.push(`Fila ${i + 2}: tiene ${v.length} columnas y la cabecera ${cab.length} (¿un «;» dentro de un texto?)`);
  return { n: i + 2, ...Object.fromEntries(cab.map((c, j) => [c, (v[j] ?? '').trim()])) };
});
const skus = new Set(), nombres = new Set();
for (const f of filas) {
  const pre = `Fila ${f.n} (${f.sku || 'sin SKU'})`;
  if (!f.sku) errores.push(`${pre}: falta el SKU`);
  if (skus.has(f.sku)) errores.push(`${pre}: SKU duplicado`); skus.add(f.sku);
  const clave = `${f.gama} ${f.nombre} ${f.formato_kg}`.toLowerCase();
  if (nombres.has(clave)) errores.push(`${pre}: producto duplicado (misma marca, nombre y formato)`); nombres.add(clave);
  if (!especies.includes(f.especie)) errores.push(`${pre}: especie «${f.especie}» no está en las categorías de tienda.config.ts (${especies.join(', ')})`);
  if (f.precio_visible !== 'no' && !/^\d+([.,]\d{1,2})?$/.test(f.precio)) errores.push(`${pre}: precio «${f.precio}» no válido (usa 13,90, o precio_visible = no para «Consultar precio»)`);
  if (!['si', 'no'].includes(f.precio_visible)) errores.push(`${pre}: precio_visible debe ser «si» o «no»`);
  if (!/^\d+([.,]\d+)?$/.test(f.formato_kg)) errores.push(`${pre}: formato_kg «${f.formato_kg}» no válido`);
  if (!['en_stock', 'bajo_pedido', 'agotado'].includes(f.disponibilidad)) errores.push(`${pre}: disponibilidad debe ser en_stock, bajo_pedido o agotado`);
  if (!['si', 'no'].includes(f.activo)) errores.push(`${pre}: activo debe ser «si» o «no»`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.fecha_alta)) errores.push(`${pre}: fecha_alta debe ser AAAA-MM-DD`);
  for (const ruta of [`${f.imagen}.webp`, `${f.imagen}-640.webp`, `${f.imagen}-320.webp`]) if (!existsSync(`public/img/productos/${ruta}`)) errores.push(`${pre}: falta la imagen public/img/productos/${ruta}`);
  if (!['definitiva', 'provisional', 'gama'].includes(f.imagen_estado)) errores.push(`${pre}: imagen_estado debe ser definitiva, provisional o gama`);
  if (f.imagen_estado !== 'definitiva') avisos.push(`${pre}: imagen ${f.imagen_estado}`);
  if (f.ficha_pdf && !/^https?:\/\//.test(f.ficha_pdf) && !existsSync(`public${f.ficha_pdf}`)) errores.push(`${pre}: no existe la ficha técnica public${f.ficha_pdf}`);
  if (!f.composicion || !f.componentes_analiticos || !f.modo_empleo) avisos.push(`${pre}: sin información técnica completa (los apartados vacíos se ocultan)`);
}
for (const f of filas) for (const r of (f.relacionados || '').split('|').filter(Boolean)) {
  if (!skus.has(r)) errores.push(`Fila ${f.n}: relacionado «${r}» no existe`);
  else if (filas.find((x) => x.sku === r).especie !== f.especie) errores.push(`Fila ${f.n}: relacionado «${r}» es de otra especie (no se permiten recomendaciones cruzadas entre especies)`);
}
// Promociones: cualquier SKU citado (precios, skus, excluidos) debe existir en el catálogo
for (const m of promos.matchAll(/'([A-Z]{2}-[A-Z0-9]+-\d+)'/g)) if (!skus.has(m[1])) errores.push(`promociones.ts: la referencia «${m[1]}» no existe en el catálogo`);
for (const m of promos.matchAll(/saco: '([a-z0-9-]+)'/g)) if (!existsSync(`public/img/productos/${m[1]}-320.webp`)) errores.push(`promociones.ts: falta la imagen ${m[1]}-320.webp`);
for (const m of config.matchAll(/destacados: \[([^\]]*)\]/g)) for (const s of m[1].match(/'[^']+'/g) || []) if (!skus.has(s.slice(1, -1))) errores.push(`tienda.config.ts: destacado ${s} no existe en el catálogo`);
const activos = filas.filter((f) => f.activo === 'si').length;
if (activos > 50) avisos.push(`${activos} referencias activas: el paquete estándar incluye hasta 50`);
console.log(`Catálogo: ${filas.length} referencias (${activos} activas).`);
if (avisos.length) console.log(`\nAvisos (${avisos.length}):\n- ` + [...new Set(avisos)].slice(0, 40).join('\n- '));
if (errores.length) { console.error(`\nErrores (${errores.length}):\n- ` + errores.join('\n- ')); process.exit(1); }
console.log('\nSin errores.');
