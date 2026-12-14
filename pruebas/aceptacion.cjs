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
  await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  const resR = await p.evaluate(() => { const t = [...document.querySelectorAll(".resena")]; return { n: t.length, etiquetadas: t.filter((x) => x.textContent.includes('Reseña de muestra')).length, aviso: !!document.querySelector('.resenas-aviso'), estrellas: t.every((x) => /de 5 estrellas/.test(x.querySelector('.estrellas')?.getAttribute('aria-label') || '')), google: t.some((x) => /verificad|Publicada en Google/i.test(x.textContent)) || !!document.querySelector('.resenas img[src*="google" i]') }; });
  ok('Reseñas: de muestra, etiquetadas una a una, con aviso, estrellas accesibles y sin atribuirlas a Google', resR.n === 6 && resR.etiquetadas === 6 && resR.aviso && resR.estrellas && !resR.google, JSON.stringify(resR));
  await p.evaluate(() => { localStorage.setItem('agrocentro-pedido-v1', JSON.stringify([{ sku: 'AF-GALPON-25', cantidad: 2 }, { sku: 'AF-PUESTA-25', cantidad: 1 }])); localStorage.setItem('agrocentro-ultimo-pedido-v1', JSON.stringify({ fecha: '2026-12-01', lineas: [{ sku: 'EF-FIBRA-15', cantidad: 1 }, { sku: 'EF-SPORT-20', cantidad: 2 }] })); });
  await p.goto(BASE + '/productos/', { waitUntil: 'domcontentloaded' });
  const lim = await p.evaluate(() => ({ c: localStorage.getItem('agrocentro-pedido-v1'), u: JSON.parse(localStorage.getItem('agrocentro-ultimo-pedido-v1')) }));
  ok('Almacenamiento local: se eliminan las referencias antiguas del carrito y del último pedido (avisando al repetirlo)', !/GALPON|FIBRA/.test(lim.c + JSON.stringify(lim.u)) && /AF-PUESTA-25/.test(lim.c) && lim.u.lineas.length === 1 && lim.u.retiradas === 1, JSON.stringify(lim));
  await p.evaluate(() => { localStorage.removeItem('agrocentro-pedido-v1'); localStorage.removeItem('agrocentro-ultimo-pedido-v1'); });
  ok('Catálogo: existen las 16 fichas individuales', fichas.length === 16, `${fichas.length} fichas`);

  // 2. Catálogo: correspondencia producto-imagen-formato, SEO de ficha y ausencia de referencias antiguas
  const csv = require('fs').readFileSync(require('path').join(__dirname, '../cliente/catalogo.csv'), 'utf8').trim().split('\n');
  const cab = csv[0].split(';'); const filas = csv.slice(1).map((l) => Object.fromEntries(l.split(';').map((v, i) => [cab[i], v])));
  const imgs = filas.map((f) => f.imagen); ok('Catálogo: cada referencia tiene su propia imagen (ninguna repetida)', new Set(imgs).size === 16, `${new Set(imgs).size} imágenes distintas`);
  const fallosFicha = [], fallosImg = [];
  for (const f of filas) {
    const slug = `${f.gama} ${f.nombre} ${f.formato_kg} kg`.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const ruta = `/productos/${slug}/`;
    const r = await p.goto(BASE + ruta);
    if (!r || r.status() !== 200) { fallosFicha.push(`${ruta} (${r && r.status()})`); continue; }
    const d = await p.evaluate(() => ({
      h1: Array.from(document.querySelectorAll('h1')).map((h) => h.textContent.replace(/\s+/g, ' ').trim()), title: document.title, desc: document.querySelector('meta[name=description]')?.content || '',
      canon: document.querySelector('link[rel=canonical]')?.href || '', img: document.querySelector('[data-img-principal]')?.getAttribute('src') || '',
      alt: document.querySelector('[data-img-principal]')?.alt || '', sku: document.querySelector('.ficha-sku')?.textContent || '',
      ld: Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((s) => JSON.parse(s.textContent)),
      og: document.querySelector('meta[property="og:image"]')?.content || '', migas: document.querySelectorAll('.migas li, nav[aria-label*="igas"] li').length,
      add: !!document.querySelector('[data-ficha] [data-add]'), wa: !!document.querySelector('[data-ficha] [data-wa="producto"]'), qty: !!document.querySelector('[data-ficha] [data-qty]'),
      recogida: document.querySelector('.ficha-entrega')?.textContent || '', pendiente: document.body.textContent.includes('pendiente de incorporar'),
    }));
    const prod = d.ld.find((x) => x['@type'] === 'Product');
    if (d.h1.length !== 1 || !d.desc || !d.canon.endsWith(ruta) || !d.alt || !prod || prod.sku !== f.sku || !d.ld.some((x) => x['@type'] === 'BreadcrumbList') || !d.og || !d.sku.includes(f.sku) || !d.add || !d.wa || !d.qty || !d.recogida.includes('Recogida') || !d.recogida.includes('Reparto') || d.pendiente) fallosFicha.push(ruta);
    if (d.img !== `/img/productos/${f.imagen}-640.webp` || !d.h1[0].includes(`${f.formato_kg} kg`) || !d.h1[0].includes(f.nombre)) fallosImg.push(`${ruta}: ${d.img} / ${d.h1[0]}`);
  }
  ok('Fichas: H1 único, SKU, metadescripción, canónica, ALT, Open Graph, datos Product y migas, cantidad, pedido, WhatsApp, recogida y reparto', fallosFicha.length === 0, fallosFicha.join(', '));
  ok('Fichas: sin mensajes «pendiente de incorporar» repetidos', fallosFicha.length === 0);
  ok('Correspondencia imagen, nombre y formato de cada ficha con el catálogo', fallosImg.length === 0, fallosImg.join(' | '));
  const antiguos = ['Ponedoras Premium', 'Porcino', 'Terneros', 'Alta energía', 'Equino Fibra', 'Pollitos iniciación', 'Ganadería', 'RF-VACMAN', 'AF-GALPON', 'CF-ALTEN'];
  const textoTodo = [];
  for (const r of ['/', '/productos/', '/ofertas/', '/rumiantes/', '/mascotas/', '/servicios/', '/nosotros/']) { await p.goto(BASE + r); textoTodo.push(await p.evaluate(() => document.body.innerText + document.documentElement.innerHTML)); }
  const quedan = antiguos.filter((x) => textoTodo.some((t) => t.includes(x)));
  ok('Ausencia de referencias y categorías antiguas', quedan.length === 0, quedan.join(', '));
  const imgRotas = [];
  for (const r of ['/', '/productos/', '/ofertas/', '/nosotros/', '/servicios/', '/contacto/']) {
    await p.goto(BASE + r); await p.evaluate(async () => { for (const i of document.querySelectorAll('img')) { i.loading = 'eager'; } window.scrollTo(0, document.body.scrollHeight); await new Promise((z) => setTimeout(z, 400)); });
    await p.waitForLoadState('networkidle');
    imgRotas.push(...await p.$$eval('img', (is) => is.filter((i) => i.complete && i.naturalWidth === 0).map((i) => `${location.pathname} ${i.getAttribute('src')}`)));
  }
  ok('Sin imágenes rotas', imgRotas.length === 0, imgRotas.join(', '));

  // 3. Buscador, filtros y ordenación
  await p.goto(BASE + '/productos/?q=gallinas');
  let n = await p.$eval('[data-num]', (e) => e.textContent);
  ok('Buscador: «gallinas» encuentra resultados', +n >= 1, `${n} resultados`);
  await p.goto(BASE + '/productos/?q=caballo%20senior');
  n = await p.$eval('[data-num]', (e) => e.textContent); ok('Buscador: varias palabras («caballo senior» = EquiFeed Senior)', n === '1', `${n} resultado`);
  await p.goto(BASE + '/productos/?q=grain');
  n = await p.$eval('[data-num]', (e) => e.textContent); ok('Buscador: «grain» encuentra CanFeed Grain Free', n === '1', `${n} resultado`);
  await p.goto(BASE + '/productos/');
  await p.check('input[name="especie"][value="mascotas"]'); n = await p.$eval('[data-num]', (e) => e.textContent); ok('Filtro por especie (Mascotas = 5)', n === '5', n);
  await p.check('input[name="kg"][value="12"]'); n = await p.$eval('[data-num]', (e) => e.textContent); ok('Filtro combinado especie + formato (Mascotas 12 kg = 4)', n === '4', n);
  await p.click('.boton-limpiar'); n = await p.$eval('[data-num]', (e) => e.textContent); ok('Limpiar filtros (16)', n === '16', n);
  await p.check('input[name="gama"][value="EquiFeed"]'); n = await p.$eval('[data-num]', (e) => e.textContent); ok('Filtro por marca (EquiFeed = 3)', n === '3', n);
  await p.click('.boton-limpiar'); await p.check('input[name="etapa"][value="Puesta"]'); n = await p.$eval('[data-num]', (e) => e.textContent); ok('Filtro por etapa (Puesta = 1)', n === '1', n);
  await p.click('.boton-limpiar'); await p.check('input[name="promo"]'); n = await p.$eval('[data-num]', (e) => e.textContent); ok('Filtro de promociones (4 AviFeed + Sport + 3 RumiFeed + Grain Free = 9)', n === '9', n);
  await p.click('.boton-limpiar'); await p.$eval('input[name="max"]', (i) => { i.value = '16'; i.dispatchEvent(new Event('input', { bubbles: true })); });
  const precios = await p.$$eval('[data-prod]:not([hidden])', (els) => els.map((e) => +e.dataset.precio)); ok('Filtro de precio (hasta 16 €: 5 productos)', precios.length === 5 && precios.every((x) => x <= 16), `${precios.length} productos`);
  await p.click('.boton-limpiar'); await p.selectOption('[data-orden]', 'precio-asc');
  const orden = await p.$$eval('[data-prod]', (els) => els.map((e) => +e.dataset.precio)); ok('Ordenación por precio ascendente', orden.every((x, i) => i === 0 || orden[i - 1] <= x), orden.join(' '));
  await p.selectOption('[data-orden]', 'precio-desc');
  const orden2 = await p.$$eval('[data-prod]', (els) => els.map((e) => +e.dataset.precio)); ok('Ordenación por precio descendente', orden2.every((x, i) => i === 0 || orden2[i - 1] >= x) && orden2[0] === 79.9);
  for (const [c, num] of [['rumiantes', 4], ['avicultura', 4], ['caballos', 3], ['mascotas', 5]]) { await p.goto(BASE + `/${c}/`); n = await p.$eval('[data-num]', (e) => e.textContent); ok(`Categoría ${c} con ${num} productos`, n === String(num), n); }
  await p.goto(BASE + '/');
  const dest = await p.$$eval('#t-dest ~ * [data-prod], [aria-labelledby="t-dest"] [data-prod]', (els) => [...new Set(els.map((e) => e.dataset.sku))]);
  ok('Inicio: 6 destacados configurados', dest.join(',') === 'AF-PUESTA-25,AF-MIXTUR-25,RF-VACUNO-25,EF-SPORT-20,CF-ADPOL-15,CF-GRAINF-12', dest.join(','));

  // 4. Carrito y pedido: el ejemplo del encargo (3 Gallinas Puesta + Sport + Adult Pollo)
  await p.goto(BASE + '/productos/avifeed-gallinas-puesta-25-kg/');
  await p.click('[data-ficha] [data-mas]'); await p.click('[data-ficha] [data-mas]'); const imp = await p.$eval('[data-importe]', (e) => e.textContent);
  ok('Ficha: selector de cantidad e importe (3 × 15,90 = 47,70 €)', imp.includes('47,70'), imp);
  await p.click('[data-ficha] [data-add]');
  const evAdd = await p.evaluate(() => window.agEventos.filter((e) => e.event === 'add_to_cart' || e.event === 'view_item').map((e) => e.event));
  ok('Analítica: view_item y add_to_cart en la ficha', evAdd.includes('view_item') && evAdd.includes('add_to_cart'), evAdd.join(','));
  await p.goto(BASE + '/productos/equifeed-sport-20-kg/'); await p.click('[data-ficha] [data-add]');
  await p.goto(BASE + '/mascotas/'); await p.click('[data-prod][data-sku="CF-ADPOL-15"] [data-add]');
  const cont = await p.$eval('.cab-carrito [data-contador]', (e) => e.textContent); ok('Añadir desde ficha y desde catálogo: contador 5 unidades', cont === '5', cont);
  await p.click('.cab-carrito'); const cajon = await p.$eval('#cajon-pedido', (d) => d.open); ok('Carrito lateral en escritorio', cajon);
  const resCajon = await p.$eval('#cajon-pedido [data-lista-cajon]', (e) => e.textContent.replace(/\s+/g, ' ')); ok('Carrito lateral: subtotal 99,50, descuento AviFeed 2,39 y total 97,11 €', resCajon.includes('99,50') && resCajon.includes('2,39') && resCajon.includes('97,11'), resCajon.slice(-160));
  await p.keyboard.press('Escape');
  await p.goto(BASE + '/pedido/'); await p.reload();
  const total = await p.$eval('.resumen-total', (e) => e.textContent); ok('Persistencia tras recargar y total estimado 97,11 €', total.includes('97,11'), total.trim());
  await p.fill('#p-nombre', 'Prueba'); await p.fill('#p-obs', 'Lo recojo el sábado');
  const msg = await p.$eval('[data-vista]', (e) => e.value);
  const esperado = ['Hola, me gustaría realizar el siguiente pedido:', '', 'Productos:', '- 3 x AviFeed Gallinas Puesta 25 kg — 47,70 €.', '- 1 x EquiFeed Sport 20 kg — 21,90 €.', '- 1 x CanFeed Adult Pollo 15 kg — 29,90 €.', '', 'Subtotal: 99,50 €.', 'Descuento adicional AviFeed: −2,39 €.', 'Total estimado: 97,11 €.', '', 'Modalidad: recogida en tienda.', 'Nombre: Prueba.', 'Observaciones: Lo recojo el sábado.', '', '¿Podéis confirmarme disponibilidad, precio definitivo y condiciones de recogida?', '', 'Muchas gracias.'].join('\n');
  ok('WhatsApp: mensaje del pedido completo igual al modelo (importes coinciden con el carrito)', msg.replace(/ /g, ' ') === esperado, msg.replace(/ /g, ' ') === esperado ? '' : JSON.stringify(msg));
  const enc = encodeURIComponent(msg); ok('WhatsApp: codificación de caracteres (€, —, ñ, ¿, á) reversible en el enlace', decodeURIComponent(enc) === msg && enc.includes('%E2%82%AC') && enc.includes('%C2%BF'));
  await p.click('input[value="reparto"]'); await p.click('[data-form-pedido] [type=submit]');
  const errLoc = await p.$eval('#e-localidad', (e) => !e.hidden); ok('Consulta de reparto exige localidad o código postal', errLoc);
  await p.fill('#p-localidad', '00000'); await p.click('[data-form-pedido] [type=submit]');
  const modal = await p.$eval('#whatsapp-demo', (d) => d.open); const txt = await p.$eval('#wa-demo-texto', (e) => e.value);
  ok('Modo demo: el envío muestra y permite copiar el mensaje sin abrir WhatsApp', modal && txt.includes('consulta de reparto') && txt.includes('00000') && !!(await p.$('#whatsapp-demo [data-copiar]')));
  const evs = await p.evaluate(() => window.agEventos.map((e) => e.event)); ok('Analítica: solicitud_pedido_whatsapp registrada y nunca «purchase»', evs.includes('solicitud_pedido_whatsapp') && evs.includes('begin_checkout') && !evs.includes('purchase'), [...new Set(evs)].join(','));
  await p.click('#whatsapp-demo [data-cerrar] >> nth=0'); await p.click('input[value="recogida"]');
  await p.click('[data-linea-mas="EF-SPORT-20"]'); let t2 = await p.$eval('.resumen-total', (e) => e.textContent); ok('Modificar cantidad (2 Sport: 119,01 €)', t2.includes('119,01'), t2.trim());
  await p.click('[data-linea-quitar="EF-SPORT-20"]'); t2 = await p.$eval('.resumen-total', (e) => e.textContent); ok('Eliminar referencia (75,21 €)', t2.includes('75,21'), t2.trim());
  // Venta incremental y volumen combinando referencias
  await p.click('[data-linea-menos="AF-PUESTA-25"]'); let sug = await p.$eval('[data-resumen]', (e) => e.textContent.replace(/\s+/g, ' '));
  ok('Venta incremental: «Añade 1 saco más de AviFeed y consigue un 5 % de descuento»', sug.includes('Añade 1 saco más de AviFeed y consigue un 5 % de descuento') && !sug.includes('−'), sug.slice(-140));
  await p.goto(BASE + '/productos/avifeed-mixtura-de-cereales-25-kg/'); await p.click('[data-ficha] [data-add]'); await p.goto(BASE + '/pedido/');
  t2 = await p.$eval('[data-resumen]', (e) => e.textContent.replace(/\s+/g, ' '));
  ok('Volumen combinando referencias AviFeed (2 Puesta + 1 Mixtura: 46,70 − 2,34)', t2.includes('2,34') && t2.includes('74,26') && !t2.includes('Añade'), t2);
  // Exclusión de RumiFeed Milk
  await p.evaluate(() => localStorage.setItem('agrocentro-pedido-v1', JSON.stringify([{ sku: 'RF-VACUNO-25', cantidad: 9 }, { sku: 'RF-MILK-25', cantidad: 1 }]))); await p.reload();
  t2 = await p.$eval('[data-resumen]', (e) => e.textContent.replace(/\s+/g, ' '));
  ok('Exclusión: RumiFeed Milk no cuenta para el −4 % (9 Vacuno + 1 Milk sin descuento)', !t2.includes('Descuento por volumen') && t2.includes('Añade 1 saco más de RumiFeed Vacuno, Ovino o Caprino'), t2);
  await p.evaluate(() => localStorage.setItem('agrocentro-pedido-v1', JSON.stringify([{ sku: 'RF-VACUNO-25', cantidad: 9 }, { sku: 'RF-OVINO-25', cantidad: 1 }, { sku: 'RF-MILK-25', cantidad: 1 }]))); await p.reload();
  t2 = await p.$eval('[data-resumen]', (e) => e.textContent.replace(/\s+/g, ' '));
  ok('Descuento porcentual por volumen RumiFeed (9 Vacuno + 1 Ovino: 139,60 × 4 % = 5,58; total 213,92)', t2.includes('5,58') && t2.includes('213,92'), t2);
  // Repetir último pedido
  await p.evaluate(() => { localStorage.setItem('agrocentro-ultimo-pedido-v1', JSON.stringify({ fecha: '2026-11-02', lineas: [{ sku: 'AF-PUESTA-25', cantidad: 3 }, { sku: 'RF-PORCEB-25', cantidad: 2 }, { sku: 'EF-SPORT-20', cantidad: 1 }] })); localStorage.setItem('agrocentro-pedido-v1', '[]'); });
  await p.reload(); const visRep = await p.$eval('[data-vacio-pedido] [data-repetir]', (e) => !e.hidden);
  await p.click('[data-vacio-pedido] [data-repetir]'); await p.waitForTimeout(200);
  const avisoRep = await p.$eval('[data-aviso-repetir]', (e) => e.textContent); t2 = await p.$eval('[data-resumen]', (e) => e.textContent.replace(/\s+/g, ' '));
  const evR = await p.evaluate(() => window.agEventos.map((e) => e.event));
  ok('Repetir último pedido: recupera líneas con precios y promociones de hoy, avisa de referencias eliminadas y no envía nada', visRep && avisoRep.includes('ya no está') && avisoRep.includes('Revisa') && t2.includes('2,39') && t2.includes('67,21') && evR.includes('repetir_pedido') && !(await p.$eval('#whatsapp-demo', (d) => d.open)), avisoRep);
  // Promoción de precio y mensajes
  await p.goto(BASE + '/productos/equifeed-sport-20-kg/'); const pr = await p.$eval('.ficha-precio', (e) => e.textContent);
  ok('Descuento directo: EquiFeed Sport 21,90 con precio habitual 23,90 tachado', pr.includes('21,90') && pr.includes('23,90'));
  await p.goto(BASE + '/productos/canfeed-grain-free-12-kg/'); const pg = await p.$eval('.ficha-precio', (e) => e.textContent);
  ok('Campaña CanFeed Grain Free 44,90 (antes 49,90)', pg.includes('44,90') && pg.includes('49,90'));
  await p.goto(BASE + '/productos/equifeed-sport-20-kg/');
  await p.click('[data-ficha] [data-wa="producto"]'); const tp = await p.$eval('#wa-demo-texto', (e) => e.value);
  ok('WhatsApp: consulta individual de producto', tp === 'Hola, estoy interesado en el producto EquiFeed Sport, formato 20 kg. ¿Podéis confirmarme disponibilidad y precio?', tp);
  await p.click('#whatsapp-demo [data-cerrar] >> nth=0'); await p.click('.asesor [data-wa]'); const tap = await p.$eval('#wa-demo-texto', (e) => e.value);
  ok('WhatsApp: asesoramiento desde la ficha identifica el producto', tap.includes('EquiFeed Sport') && tap.includes('asesoramiento'), tap);
  await p.goto(BASE + '/ofertas/'); await p.click('.promo [data-wa="promocion"] >> nth=0'); const tpr = await p.$eval('#wa-demo-texto', (e) => e.value);
  ok('WhatsApp: consulta de promoción', tpr === 'Hola, he visto vuestra promoción de 5 % de descuento desde 3 sacos AviFeed y me gustaría recibir más información.', tpr);
  await p.goto(BASE + '/caballos/'); await p.click('.asesor [data-wa]'); const tas = await p.$eval('#wa-demo-texto', (e) => e.value);
  ok('WhatsApp: solicitud de asesoramiento por especie', tas === 'Hola, necesito asesoramiento sobre alimentación para caballos. ¿Podéis ayudarme?', tas);
  const waZonas = {};
  for (const r of ['/', '/productos/canfeed-puppy-12-kg/', '/ofertas/', '/pedido/', '/servicios/', '/contacto/']) { await p.goto(BASE + r); waZonas[r] = await p.$$eval('[data-wa]', (e) => e.length); }
  ok('WhatsApp presente en cabecera, fichas, promociones, pedido, servicios y contacto', Object.values(waZonas).every((x) => x > 0), JSON.stringify(waZonas));
  // Caducidad: con la fecha simulada en marzo de 2027 las campañas desaparecen y el carrito no aplica descuentos
  const cc = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await cc.addInitScript(() => { const F = Date; const t = new F('2027-03-15T10:00:00').getTime(); class D extends F { constructor(...a) { super(...(a.length ? a : [t])); } static now() { return t; } } window.Date = D; localStorage.setItem('agrocentro-pedido-v1', JSON.stringify([{ sku: 'AF-PUESTA-25', cantidad: 3 }, { sku: 'EF-SPORT-20', cantidad: 1 }])); });
  const pc = await cc.newPage(); await pc.goto(BASE + '/ofertas/');
  const visibles = await pc.$$eval('.promo', (e) => e.filter((x) => !x.hidden).length);
  await pc.goto(BASE + '/productos/equifeed-sport-20-kg/'); const pcad = await pc.$eval('.ficha-precio', (e) => e.textContent);
  await pc.goto(BASE + '/pedido/'); const rcad = await pc.$eval('[data-resumen]', (e) => e.textContent.replace(/\s+/g, ' '));
  ok('Caducidad: campañas vencidas se ocultan, el precio vuelve al habitual y el carrito no aplica descuentos', visibles === 0 && pcad.includes('23,90') && !pcad.includes('21,90') && rcad.includes('71,60') && !rcad.includes('−'), `${visibles} visibles; ${pcad.trim()}; ${rcad}`);
  await cc.close();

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
  await pm.goto(BASE + '/productos/canfeed-adult-pollo-15-kg/');
  const tapado = await pm.evaluate(() => { const out = []; for (const sel of ['[data-ficha] [data-add]', '[data-ficha] [data-wa]']) { const el = document.querySelector(sel); el.scrollIntoView({ block: 'end' }); window.scrollBy(0, 0); const r = el.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.bottom - 4); if (!el.contains(top)) out.push(sel); } return out; });
  await pm.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); 
  const pieVisible = await pm.evaluate(() => { const l = document.querySelector('.pie-legal'); const r = l.getBoundingClientRect(); const b = document.querySelector('.barra-movil').getBoundingClientRect(); return r.bottom <= b.top + 2; });
  ok('Móvil: la barra inferior no tapa los botones de compra ni el final de la página', tapado.length === 0 && pieVisible, tapado.join(','));
  const fuentes = await pm.$$eval('body *', (els) => els.filter((e) => e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && e.getClientRects().length && parseFloat(getComputedStyle(e).fontSize) < 11.5).map((e) => e.className || e.tagName).slice(0, 5));
  ok('Móvil: sin textos por debajo de 11,5 px', fuentes.length === 0, fuentes.join(' | '));
  const anchos = {};
  for (const w of [320, 375, 390, 430, 768, 1440]) {
    const c = await b.newContext({ viewport: { width: w, height: 900 } }); const q = await c.newPage(); const malas = [];
    for (const r of ['/', '/productos/', fichas[0], '/productos/canfeed-grain-free-12-kg/', '/pedido/', '/ofertas/', '/servicios/', '/nosotros/', '/contacto/', '/privacidad/', '/mascotas/']) {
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
