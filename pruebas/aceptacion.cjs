/* Pruebas de aceptación de la plantilla. Uso: node pruebas/aceptacion.cjs http://localhost:4321
   Requiere Playwright (no es dependencia del proyecto para no engordar el despliegue). */
const { chromium } = require('playwright');
const BASE = process.argv[2] || 'http://localhost:4321';
const res = [];
const ok = (nombre, cond, detalle = '') => { res.push({ nombre, ok: !!cond, detalle }); console.log(`${cond ? 'OK  ' : 'FALLO'} ${nombre}${detalle ? ' — ' + detalle : ''}`); };

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const errores = [];
  p.on('console', (m) => { if (m.type() === 'error') errores.push(`${p.url()}: ${m.text()}`); });
  p.on('pageerror', (e) => errores.push(`${p.url()}: ${e}`));

  // 1. Rastreo de enlaces internos (navegación completa y enlaces rotos)
  const vistas = new Set(); const cola = ['/']; const rotos = []; const sinNoindex = [];
  while (cola.length) {
    const ruta = cola.shift(); if (vistas.has(ruta)) continue; vistas.add(ruta);
    const r = await p.goto(BASE + ruta, { waitUntil: 'domcontentloaded' });
    if (!r || r.status() >= 400) { rotos.push(`${ruta} (${r && r.status()})`); continue; }
    const robots = await p.$eval('meta[name="robots"]', (m) => m.content).catch(() => '');
    if (!robots.includes('noindex')) sinNoindex.push(ruta);
    const enlaces = await p.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href')));
    for (const h of enlaces) {
      if (!h || !h.startsWith('/') || h.startsWith('//')) continue;
      const limpio = h.split('#')[0].split('?')[0]; if (limpio && !vistas.has(limpio)) cola.push(limpio);
    }
  }
  const sm0 = await (await p.goto(BASE + '/sitemap.xml')).text();
  const urlsSm = [...sm0.matchAll(/<loc>([^<]+)<\/loc>/g)].map((x) => new URL(x[1]).pathname);
  const noAlcanzadas = urlsSm.filter((u) => !vistas.has(u));
  ok('Navegación: todas las páginas del sitemap se alcanzan desde el inicio', urlsSm.length > 0 && noAlcanzadas.length === 0, `${vistas.size} páginas rastreadas, ${urlsSm.length} en el sitemap; sin alcanzar: ${noAlcanzadas.join(', ') || 'ninguna'}`);
  ok('Sin enlaces internos rotos', rotos.length === 0, rotos.join(', '));
  ok('Todas las páginas con noindex (modo demo)', sinNoindex.length === 0, sinNoindex.join(', '));
  const fichas = [...vistas].filter((v) => /^\/productos\/[^/]+\/$/.test(v));
  ok('Existen las 16 fichas individuales', fichas.length === 16, `${fichas.length} fichas`);

  // 2. Correspondencia producto-imagen y SEO de ficha
  let fallosFicha = [];
  for (const f of fichas) {
    await p.goto(BASE + f);
    const d = await p.evaluate(() => ({
      h1: document.querySelectorAll('h1').length, title: document.title, desc: document.querySelector('meta[name=description]')?.content || '',
      canon: document.querySelector('link[rel=canonical]')?.href || '', img: document.querySelector('[data-img-principal]')?.getAttribute('src') || '',
      alt: document.querySelector('[data-img-principal]')?.alt || '', gama: document.querySelector('.ficha-cat')?.textContent || '',
      ld: Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((s) => JSON.parse(s.textContent)['@type']),
      og: document.querySelector('meta[property="og:image"]')?.content || '',
    }));
    const gama = d.gama.split('·')[1].trim().toLowerCase();
    if (d.h1 !== 1 || !d.desc || !d.canon.endsWith(f) || !d.img.includes(`/${gama}-`) || !d.alt || !d.ld.includes('Product') || !d.ld.includes('BreadcrumbList') || !d.og) fallosFicha.push(f);
  }
  ok('Fichas: H1 único, metadescripción, canónica, ALT, Open Graph, datos estructurados Product y migas', fallosFicha.length === 0, fallosFicha.join(', '));
  ok('Cada ficha muestra la imagen de su gama', fallosFicha.length === 0, 'imagen provisional por gama hasta tener las 16 individuales');

  // 3. Buscador y filtros
  await p.goto(BASE + '/productos/?q=gallinas');
  let n = await p.$eval('[data-num]', (e) => e.textContent);
  ok('Buscador: «gallinas» encuentra resultados', +n >= 1, `${n} resultados`);
  await p.goto(BASE + '/productos/?q=caballo%20senior');
  n = await p.$eval('[data-num]', (e) => e.textContent); ok('Buscador: varias palabras («caballo senior»)', n === '1', `${n} resultado`);
  await p.goto(BASE + '/productos/');
  await p.check('input[name="especie"][value="perros"]'); n = await p.$eval('[data-num]', (e) => e.textContent); ok('Filtro por especie (perros = 4)', n === '4', n);
  await p.check('input[name="kg"][value="12"]'); n = await p.$eval('[data-num]', (e) => e.textContent); ok('Filtro combinado especie + formato (perros 12 kg = 2)', n === '2', n);
  await p.click('.boton-limpiar'); n = await p.$eval('[data-num]', (e) => e.textContent); ok('Limpiar filtros', n === '16', n);
  await p.check('input[name="gama"][value="EquiFeed"]'); n = await p.$eval('[data-num]', (e) => e.textContent); ok('Filtro por marca (EquiFeed = 4)', n === '4', n);
  await p.click('.boton-limpiar'); await p.check('input[name="etapa"][value="Puesta"]'); n = await p.$eval('[data-num]', (e) => e.textContent); ok('Filtro por etapa (Puesta = 2)', n === '2', n);
  await p.click('.boton-limpiar'); await p.check('input[name="promo"]'); n = await p.$eval('[data-num]', (e) => e.textContent); ok('Filtro de promociones', +n >= 3, n);
  await p.click('.boton-limpiar'); await p.$eval('input[name="max"]', (i) => { i.value = '16'; i.dispatchEvent(new Event('input', { bubbles: true })); });
  const precios = await p.$$eval('[data-prod]:not([hidden])', (els) => els.map((e) => +e.dataset.precio)); ok('Filtro de precio (hasta 16 €)', precios.length > 0 && precios.every((x) => x <= 16), `${precios.length} productos`);
  await p.click('.boton-limpiar'); await p.selectOption('[data-orden]', 'precio-asc');
  const orden = await p.$$eval('[data-prod]', (els) => els.map((e) => +e.dataset.precio)); ok('Ordenación por precio ascendente', orden.every((x, i) => i === 0 || orden[i - 1] <= x));
  await p.goto(BASE + '/avicultura/'); n = await p.$eval('[data-num]', (e) => e.textContent); ok('Página de categoría Avicultura con 4 productos', n === '4', n);

  // 4. Carrito: añadir, cantidades, importes, persistencia, mensaje
  await p.goto(BASE + '/productos/avifeed-gallinas-ponedoras-25-kg/');
  await p.click('[data-ficha] [data-mas]'); const imp = await p.$eval('[data-importe]', (e) => e.textContent);
  ok('Selector de cantidad e importe en ficha (2 × 15,90 = 31,80 €)', imp.includes('31,80'), imp);
  await p.click('[data-ficha] [data-add]');
  await p.goto(BASE + '/productos/equifeed-equino-mantenimiento-20-kg/'); await p.click('[data-ficha] [data-add]');
  await p.goto(BASE + '/perros/'); await p.click('[data-prod][data-texto*="cf-adpol-15"] [data-add]');
  const cont = await p.$eval('.cab-carrito [data-contador]', (e) => e.textContent); ok('Contador del carrito (4 unidades)', cont === '4', cont);
  await p.click('.cab-carrito'); const cajon = await p.$eval('#cajon-pedido', (d) => d.open); ok('Carrito lateral desplegable en escritorio', cajon);
  const totalCajon = await p.$eval('[data-total-cajon]', (e) => e.textContent); ok('Total en el carrito lateral (80,20 €)', totalCajon.includes('80,20'), totalCajon);
  await p.keyboard.press('Escape');
  await p.goto(BASE + '/pedido/'); await p.reload();
  const total = await p.$eval('.resumen-total', (e) => e.textContent); ok('Persistencia tras recargar y total estimado 80,20 €', total.includes('80,20'), total.trim());
  await p.fill('#p-nombre', 'Prueba'); await p.fill('#p-obs', 'Lo recojo el sábado');
  const msg = await p.$eval('[data-vista]', (e) => e.value);
  const esperado = ['Hola, me gustaría realizar el siguiente pedido:', '', '• 2 x AviFeed Gallinas ponedoras, 25 kg — 31,80 €.', '• 1 x EquiFeed Equino mantenimiento, 20 kg — 18,50 €.', '• 1 x CanFeed Adulto pollo y arroz, 15 kg — 29,90 €.', '', 'Total estimado: 80,20 €.', 'Modalidad: recogida en tienda.', 'Nombre: Prueba.', 'Observaciones: Lo recojo el sábado.', '', '¿Podéis confirmarme disponibilidad, precio definitivo y condiciones de recogida?', 'Muchas gracias.'].join('\n');
  ok('Mensaje de WhatsApp del pedido igual al modelo', msg.replace(/ /g, ' ') === esperado, msg === esperado ? '' : JSON.stringify(msg));
  await p.click('input[value="reparto"]'); await p.click('[data-form-pedido] [type=submit]');
  const errLoc = await p.$eval('#e-localidad', (e) => !e.hidden); ok('Reparto exige localidad o código postal', errLoc);
  await p.fill('#p-localidad', '00000'); await p.click('[data-form-pedido] [type=submit]');
  const modal = await p.$eval('#whatsapp-demo', (d) => d.open); const txt = await p.$eval('#wa-demo-texto', (e) => e.value);
  ok('Demo: el envío muestra el mensaje sin abrir WhatsApp', modal && txt.includes('consulta de reparto') && txt.includes('00000'));
  const evs = await p.evaluate(() => window.agEventos.map((e) => e.event)); ok('Evento solicitud_pedido_whatsapp registrado (no cuenta como venta)', evs.includes('solicitud_pedido_whatsapp') && !evs.includes('purchase'), evs.join(','));
  await p.click('#whatsapp-demo [data-cerrar] >> nth=0');
  // modificar y eliminar
  await p.click('[data-linea-mas="EF-MANT-20"]'); let t2 = await p.$eval('.resumen-total', (e) => e.textContent); ok('Modificar cantidad en el pedido (98,70 €)', t2.includes('98,70'), t2.trim());
  await p.click('[data-linea-quitar="EF-MANT-20"]'); t2 = await p.$eval('.resumen-total', (e) => e.textContent); ok('Eliminar referencia del pedido (61,70 €)', t2.includes('61,70'), t2.trim());
  // promoción por volumen
  await p.click('[data-linea-mas="AF-GALPON-25"]'); t2 = await p.$eval('[data-resumen]', (e) => e.textContent);
  ok('Promoción por volumen: 3 sacos ponedoras → 5 % (47,70 − 2,39)', t2.includes('2,39') && t2.includes('75,21'), t2.replace(/\s+/g, ' ').trim());
  // promoción de precio
  await p.goto(BASE + '/productos/equifeed-equino-sport-20-kg/'); const pr = await p.$eval('.ficha-precio', (e) => e.textContent);
  ok('Promoción de precio visible con precio anterior (21,90 / 23,90)', pr.includes('21,90') && pr.includes('23,90'));
  await p.click('[data-ficha] [data-wa="producto"]'); const tp = await p.$eval('#wa-demo-texto', (e) => e.value);
  ok('Mensaje de consulta de producto', tp === 'Hola, estoy interesado en el producto EquiFeed Equino Sport, formato 20 kg. ¿Podéis confirmarme disponibilidad y precio?', tp);
  await p.goto(BASE + '/ofertas/'); await p.click('.promo [data-wa="promocion"] >> nth=0'); const tpr = await p.$eval('#wa-demo-texto', (e) => e.value);
  ok('Mensaje de consulta de promoción', tpr.startsWith('Hola, he visto vuestra promoción de '), tpr);
  await p.goto(BASE + '/caballos/'); await p.click('.asesor [data-wa]'); const tas = await p.$eval('#wa-demo-texto', (e) => e.value);
  ok('Mensaje de asesoramiento por especie', tas === 'Hola, necesito asesoramiento sobre alimentación para caballos. ¿Podéis ayudarme?', tas);

  // 5. Móvil
  const m = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const pm = await m.newPage();
  pm.on('pageerror', (e) => errores.push(`móvil ${pm.url()}: ${e}`));
  await pm.goto(BASE + '/');
  const barra = await pm.$eval('.barra-movil', (e) => getComputedStyle(e).display); const flot = await pm.$eval('.wa-flotante', (e) => getComputedStyle(e).display);
  ok('Móvil: barra inferior visible y sin botón flotante duplicado', barra === 'grid' && flot === 'none');
  await pm.click('[data-toggle-menu]'); const menu = await pm.$eval('#menu-principal', (e) => getComputedStyle(e).display); ok('Móvil: menú hamburguesa', menu === 'block');
  await pm.click('[data-toggle-menu]');
  await pm.goto(BASE + '/productos/'); await pm.click('[data-abrir-filtros]'); const fil = await pm.$eval('[data-filtros]', (e) => e.classList.contains('abierto')); ok('Móvil: panel desplegable de filtros', fil);
  await pm.click('.filtros-pie-movil [data-cerrar-filtros]');
  const pequeños = await pm.$$eval('button:not(.sr), a.btn, .barra-movil a', (els) => els.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (r.height < 40 || r.width < 40); }).map((e) => e.className || e.textContent.trim()).slice(0, 5));
  ok('Móvil: botones con tamaño táctil suficiente (≥ 40 px)', pequeños.length === 0, pequeños.join(' | '));
  const anchos = {};
  for (const w of [320, 375, 390, 430, 768, 1440]) {
    const c = await b.newContext({ viewport: { width: w, height: 900 } }); const q = await c.newPage(); const malas = [];
    for (const r of ['/', '/productos/', fichas[0], '/pedido/', '/ofertas/', '/servicios/', '/nosotros/', '/contacto/', '/privacidad/']) {
      await q.goto(BASE + r); const sw = await q.evaluate(() => document.documentElement.scrollWidth); if (sw > w) malas.push(`${r}=${sw}`);
    }
    anchos[w] = malas; await c.close();
  }
  ok('Sin desplazamiento horizontal en 320, 375, 390, 430, 768 y 1440 px', Object.values(anchos).every((x) => !x.length), JSON.stringify(anchos));

  // 6. SEO y protección de la demo
  const robots = await (await p.goto(BASE + '/robots.txt')).text(); ok('robots.txt bloquea la indexación en demo', robots.includes('Disallow: /'));
  const sm = await (await p.goto(BASE + '/sitemap.xml')).text(); ok('sitemap.xml generado con las fichas', (sm.match(/<url>/g) || []).length >= 30);
  const r404 = await p.goto(BASE + '/no-existe/'); ok('Página 404 propia', r404.status() === 404 || (await p.content()).includes('No encontramos'));
  await p.goto(BASE + '/'); const ldHome = await p.$$eval('script[type="application/ld+json"]', (s) => s.map((x) => JSON.parse(x.textContent)['@type'])); ok('Datos estructurados LocalBusiness (Store) en inicio', ldHome.includes('Store'));
  const reales = errores.filter((e) => !e.includes('/no-existe/'));
  ok('Sin errores de consola en todo el recorrido (salvo el 404 provocado a propósito)', reales.length === 0, reales.slice(0, 5).join(' | '));

  require('fs').writeFileSync(require('path').join(__dirname, 'resultados.json'), JSON.stringify({ fecha: new Date().toISOString(), base: BASE, total: res.length, superadas: res.filter((x) => x.ok).length, resultados: res }, null, 2));
  console.log(`\n${res.filter((x) => x.ok).length}/${res.length} pruebas superadas`);
  await b.close();
})();
