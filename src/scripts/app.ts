/* Lógica del navegador: carrito, WhatsApp, eventos de analítica y pequeñas interacciones. Sin dependencias. */
import { calcularPedido, euros, kgTxt, promoVigente, precioActual, textoSugerencia, type Linea, type ProductoLigero, type PromoLigera } from '../lib/precios';

type Datos = {
  productos: Record<string, ProductoLigero>; promos: PromoLigera[];
  config: { entorno: string; whatsapp: string; nombre: string; mensajes: Record<string, string>; especies: Record<string, string> };
  analitica: { ga4: string };
};
const datos: Datos = JSON.parse(document.getElementById('datos-tienda')!.textContent || '{}');
export const D = datos;
const CLAVE = 'agrocentro-pedido-v1';
const CLAVE_ULTIMO = 'agrocentro-ultimo-pedido-v1';
const esDemo = datos.config.entorno === 'demo' || !datos.config.whatsapp;
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

/* ---------- Analítica: una única función. No cuenta clics como ventas. ---------- */
declare global { interface Window { dataLayer: unknown[]; gtag?: (...a: unknown[]) => void; agEventos: unknown[] } }
window.dataLayer = window.dataLayer || [];
window.agEventos = [];
export function evento(nombre: string, params: Record<string, unknown> = {}) {
  const e = { event: nombre, ...params };
  window.dataLayer.push(e);
  window.agEventos.push(e);
  if (window.gtag) window.gtag('event', nombre, params);
}
// Consentimiento: GA4 solo se carga si hay ID configurado y el usuario acepta.
(() => {
  const ga = datos.analitica?.ga4;
  if (!ga) return;
  const caja = $('[data-consentimiento]');
  const cargar = () => {
    const s = document.createElement('script'); s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${ga}`; document.head.appendChild(s);
    window.gtag = function () { window.dataLayer.push(arguments); }; window.gtag('js', new Date()); window.gtag('config', ga, { anonymize_ip: true });
  };
  const v = localStorage.getItem('agrocentro-cookies');
  if (v === 'aceptar') cargar(); else if (!v && caja) caja.hidden = false;
  $$('[data-cookies]').forEach((b) => b.addEventListener('click', () => {
    localStorage.setItem('agrocentro-cookies', b.dataset.cookies!); if (caja) caja.hidden = true; if (b.dataset.cookies === 'aceptar') cargar();
  }));
})();

/* ---------- Carrito ---------- */
export const carrito = {
  leer(): Linea[] {
    try { const l = JSON.parse(localStorage.getItem(CLAVE) || '[]'); return Array.isArray(l) ? l.filter((x) => datos.productos[x.sku] && datos.productos[x.sku].disp !== 'agotado' && x.cantidad > 0) : []; } catch { return []; }
  },
  guardar(l: Linea[]) { localStorage.setItem(CLAVE, JSON.stringify(l)); document.dispatchEvent(new CustomEvent('carrito')); },
  añadir(sku: string, n = 1) {
    const l = carrito.leer(); const x = l.find((i) => i.sku === sku);
    if (x) x.cantidad = Math.min(99, x.cantidad + n); else l.push({ sku, cantidad: Math.min(99, n) });
    carrito.guardar(l);
  },
  fijar(sku: string, n: number) {
    let l = carrito.leer();
    if (n <= 0) l = l.filter((i) => i.sku !== sku); else { const x = l.find((i) => i.sku === sku); if (x) x.cantidad = Math.min(99, n); }
    carrito.guardar(l);
  },
  quitar(sku: string) { carrito.guardar(carrito.leer().filter((i) => i.sku !== sku)); },
  vaciar() { carrito.guardar([]); },
  resumen() { return calcularPedido(carrito.leer(), datos.productos, datos.promos); },
  /** Guarda el pedido enviado para poder repetirlo (solo en este navegador, sin cuenta de usuario). */
  guardarUltimo() { localStorage.setItem(CLAVE_ULTIMO, JSON.stringify({ fecha: new Date().toISOString().slice(0, 10), lineas: carrito.leer() })); },
  ultimo(): { fecha: string; lineas: Linea[]; retiradas?: number } | null {
    try { const u = JSON.parse(localStorage.getItem(CLAVE_ULTIMO) || 'null'); return u && Array.isArray(u.lineas) && u.lineas.length ? u : null; } catch { return null; }
  },
  /** Recupera el último pedido: precios y promociones actuales, sin referencias eliminadas ni agotadas. No envía nada. */
  repetirUltimo() {
    const u = carrito.ultimo(); if (!u) return null;
    const eliminadas = (u.retiradas || 0) + u.lineas.filter((l) => !datos.productos[l.sku]).length;
    const noDisponibles = u.lineas.filter((l) => datos.productos[l.sku]?.disp === 'agotado').map((l) => datos.productos[l.sku]);
    const validas = u.lineas.filter((l) => datos.productos[l.sku] && datos.productos[l.sku].disp !== 'agotado' && l.cantidad > 0);
    const actual = carrito.leer();
    for (const l of validas) { const x = actual.find((i) => i.sku === l.sku); if (x) x.cantidad = Math.min(99, Math.max(x.cantidad, l.cantidad)); else actual.push({ sku: l.sku, cantidad: Math.min(99, l.cantidad) }); }
    carrito.guardar(actual);
    evento('repetir_pedido', { lineas: validas.length, eliminadas, no_disponibles: noDisponibles.length });
    return { fecha: u.fecha, añadidas: validas.length, eliminadas, noDisponibles };
  },
};
/** Limpieza al cargar: quita del almacenamiento local las referencias que ya no existen en el catálogo (p. ej. tras
 *  retirar productos). En el último pedido se guarda cuántas se quitaron, para avisar al repetirlo. */
(() => {
  try {
    const c = JSON.parse(localStorage.getItem(CLAVE) || '[]');
    if (Array.isArray(c)) { const l = c.filter((x) => x && datos.productos[x.sku] && x.cantidad > 0); if (l.length !== c.length) localStorage.setItem(CLAVE, JSON.stringify(l)); }
    else localStorage.removeItem(CLAVE);
    const u = JSON.parse(localStorage.getItem(CLAVE_ULTIMO) || 'null');
    if (u && Array.isArray(u.lineas)) {
      const l = u.lineas.filter((x: Linea) => x && datos.productos[x.sku]);
      if (l.length !== u.lineas.length) {
        const retiradas = (u.retiradas || 0) + u.lineas.length - l.length;
        if (l.length) localStorage.setItem(CLAVE_ULTIMO, JSON.stringify({ ...u, lineas: l, retiradas })); else localStorage.removeItem(CLAVE_ULTIMO);
      }
    }
  } catch { /* almacenamiento no disponible */ }
})();
window.addEventListener('storage', (e) => { if (e.key === CLAVE) document.dispatchEvent(new CustomEvent('carrito')); });

export const nombreProd = (p: ProductoLigero) => `${p.gama} ${p.nombre}, ${kgTxt(p.kg)}`;

function pintarContadores() {
  const n = carrito.resumen().unidades;
  $$('[data-contador]').forEach((c) => { c.textContent = String(n); c.classList.toggle('vacio', n === 0); });
  $$('[data-abrir-cajon]').forEach((a) => a.setAttribute('aria-label', `Mi pedido: ${n} ${n === 1 ? 'unidad' : 'unidades'}`));
}

const toastEl = $('[data-toast]');
let toastT: number | undefined;
export function aviso(html: string) {
  if (!toastEl) return;
  toastEl.innerHTML = html; toastEl.classList.add('visible');
  clearTimeout(toastT); toastT = window.setTimeout(() => toastEl.classList.remove('visible'), 3500);
}

/* ---------- Cajón lateral (escritorio) ---------- */
const cajon = $<HTMLDialogElement>('#cajon-pedido');
export function lineaHtml(l: ReturnType<typeof carrito.resumen>['detalle'][number], compacta = false) {
  const p = l.producto; const n = `${p.gama} ${p.nombre}`;
  const precioUd = l.precio === null ? 'precio a consultar' : `${euros(l.precio)}/ud.${l.anterior ? ` <s>${euros(l.anterior)}</s>` : ''}`;
  return `<li class="linea" data-linea="${p.sku}">
    <img src="/img/productos/${p.img}-320.webp" alt="" width="64" height="80" loading="lazy" />
    <div class="linea-info">
      <a href="/productos/${p.slug}/" class="linea-nombre">${n}</a>
      <span class="linea-meta">${kgTxt(p.kg)} · ${precioUd}${p.disp === 'bajo_pedido' ? ' · <span class="linea-aviso">Bajo pedido</span>' : ''}</span>
      <div class="linea-ctrl">
        <div class="cantidad cantidad-sm">
          <button type="button" class="cantidad-btn" data-linea-menos="${p.sku}" aria-label="Quitar una unidad de ${n}">−</button>
          <input type="number" min="1" max="99" value="${l.cantidad}" data-linea-qty="${p.sku}" aria-label="Cantidad de ${n}" inputmode="numeric" />
          <button type="button" class="cantidad-btn" data-linea-mas="${p.sku}" aria-label="Añadir una unidad de ${n}">+</button>
        </div>
        <button type="button" class="linea-quitar" data-linea-quitar="${p.sku}" aria-label="Eliminar ${n} del pedido">${compacta ? 'Quitar' : 'Eliminar'}</button>
      </div>
    </div>
    <strong class="linea-importe">${l.importe === null ? '<span class="linea-pendiente">Pendiente de valoración</span>' : euros(l.importe)}</strong>
  </li>`;
}
/** Resumen de importes. Nunca presenta un subtotal parcial como total definitivo. */
export function resumenHtml(r: ReturnType<typeof carrito.resumen>) {
  const filas: string[] = [];
  filas.push(`<p><span>${r.completo ? 'Subtotal' : 'Subtotal de productos con precio'} (${r.unidades - r.detalle.filter((l) => l.pendiente).reduce((s, l) => s + l.cantidad, 0)} ud.)</span><span>${euros(r.subtotal)}</span></p>`);
  for (const d of r.descuentos) filas.push(`<p class="descuento"><span>${d.texto}</span><span>−${euros(d.importe)}</span></p>`);
  if (!r.completo) filas.push(`<p class="pendientes"><span>Pendiente de valoración</span><span>${r.pendientes} ${r.pendientes === 1 ? 'producto' : 'productos'}</span></p>`);
  filas.push(`<p class="resumen-total"><strong>${r.completo ? 'Total estimado' : 'Importe estimado conocido'}</strong><strong data-total>${euros(r.total)}</strong></p>`);
  if (!r.completo) filas.push(`<p class="nota-mini">El importe final incluirá los productos con precio a consultar, que la tienda te confirmará.</p>`);
  for (const sg of r.sugerencias) filas.push(`<p class="sugerencia" data-sugerencia="${sg.promo.id}"><span aria-hidden="true">%</span> ${textoSugerencia(sg)}</p>`);
  return filas.join('');
}
function pintarCajon() {
  if (!cajon) return;
  const r = carrito.resumen();
  const cuerpo = $('[data-lista-cajon]', cajon)!;
  const u = carrito.ultimo();
  cuerpo.innerHTML = r.detalle.length
    ? `<ul class="lineas">${r.detalle.map((l) => lineaHtml(l, true)).join('')}</ul><div class="resumen-filas">${resumenHtml(r)}</div>`
    : `<div class="vacio-msg"><p>Tu pedido está vacío.</p><a class="btn btn-rojo" href="/productos/">Ver catálogo</a>${u ? `<a class="btn btn-borde" href="/pedido/?repetir=1" data-repetir-enlace>Repetir mi último pedido</a>` : ''}</div>`;
  $('[data-pie-cajon]', cajon)!.hidden = !r.detalle.length;
}
const escritorio = () => window.matchMedia('(min-width: 1024px)').matches;
$$('[data-abrir-cajon]').forEach((a) => a.addEventListener('click', (e) => {
  if (!cajon || !escritorio() || location.pathname.startsWith('/pedido')) return;
  e.preventDefault(); pintarCajon(); cajon.showModal();
}));
$$<HTMLDialogElement>('dialog').forEach((d) => {
  d.addEventListener('click', (e) => { if (e.target === d || (e.target as HTMLElement).closest('[data-cerrar]')) d.close(); });
});

/* Controles de línea (cajón y página de pedido) */
document.addEventListener('click', (e) => {
  const t = (e.target as HTMLElement).closest<HTMLElement>('[data-linea-menos],[data-linea-mas],[data-linea-quitar]');
  if (!t) return;
  const l = carrito.leer();
  if (t.dataset.lineaQuitar) { carrito.quitar(t.dataset.lineaQuitar); evento('remove_from_cart', { item_id: t.dataset.lineaQuitar }); return; }
  const sku = t.dataset.lineaMenos || t.dataset.lineaMas!;
  const x = l.find((i) => i.sku === sku); if (!x) return;
  const n = x.cantidad + (t.dataset.lineaMas ? 1 : -1);
  if (n <= 0) { carrito.quitar(sku); evento('remove_from_cart', { item_id: sku }); } else carrito.fijar(sku, n);
});
document.addEventListener('change', (e) => {
  const t = e.target as HTMLInputElement;
  if (!t.dataset?.lineaQty) return;
  const n = Math.max(0, Math.min(99, parseInt(t.value, 10) || 0));
  if (n === 0) { carrito.quitar(t.dataset.lineaQty); evento('remove_from_cart', { item_id: t.dataset.lineaQty }); } else carrito.fijar(t.dataset.lineaQty, n);
});
document.addEventListener('carrito', () => { pintarContadores(); if (cajon?.open) pintarCajon(); });

/* ---------- Selectores de cantidad ---------- */
$$('[data-cantidad]').forEach((c) => {
  const inp = $<HTMLInputElement>('[data-qty]', c)!;
  const set = (n: number) => { inp.value = String(Math.max(1, Math.min(99, n || 1))); inp.dispatchEvent(new Event('input', { bubbles: true })); };
  $('[data-menos]', c)!.addEventListener('click', () => set(+inp.value - 1));
  $('[data-mas]', c)!.addEventListener('click', () => set(+inp.value + 1));
  inp.addEventListener('change', () => set(+inp.value));
});

/* ---------- Añadir al pedido ---------- */
document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-add]');
  if (!b) return;
  const sku = b.dataset.add!; const p = datos.productos[sku]; if (!p) return;
  const scope = b.closest('[data-ficha]') || b.closest('[data-prod]');
  const inp = scope ? $<HTMLInputElement>('[data-qty]', scope) : null;
  const n = Math.max(1, Math.min(99, parseInt(inp?.value || '1', 10) || 1));
  carrito.añadir(sku, n);
  const { precio } = precioActual(sku, p.precio, datos.promos);
  evento('add_to_cart', { currency: 'EUR', value: +(precio * n).toFixed(2), items: [{ item_id: sku, item_name: `${p.gama} ${p.nombre}`, item_brand: p.gama, item_category: p.especie, price: precio, quantity: n }], ...(b.dataset.promoId ? { promotion_id: b.dataset.promoId } : {}) });
  if (b.dataset.promoId) evento('select_promotion', { promotion_id: b.dataset.promoId });
  b.classList.add('hecho'); setTimeout(() => b.classList.remove('hecho'), 1200);
  aviso(`<strong>Añadido:</strong> ${n} × ${p.gama} ${p.nombre}. <a href="/pedido/">Ver mi pedido</a>`);
});

/* ---------- WhatsApp ---------- */
const plantilla = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
export function mensajeOrigen(el: HTMLElement): string {
  const o = el.dataset.wa || 'general'; const m = datos.config.mensajes;
  if (o === 'producto') return plantilla(m.producto, { producto: el.dataset.producto || '', formato: el.dataset.formato || '' });
  if (o === 'promocion') return plantilla(m.promocion, { campana: el.dataset.campana || '' });
  if (o === 'asesoramiento') return el.dataset.producto && m.asesoramientoProducto
    ? plantilla(m.asesoramientoProducto, { producto: el.dataset.producto, formato: el.dataset.formato || '', especie: el.dataset.especie || '' })
    : plantilla(m.asesoramiento, { especie: el.dataset.especie || 'mis animales' });
  if (o === 'pedido') return el.dataset.texto || '';
  return m.general.trim();
}
const waModal = $<HTMLDialogElement>('#whatsapp-demo');
export function abrirWhatsApp(texto: string, origen: string, extra: Record<string, unknown> = {}) {
  evento(origen === 'pedido' ? 'solicitud_pedido_whatsapp' : 'clic_whatsapp', { origen, ...extra });
  if (origen === 'asesoramiento') evento('solicitud_asesoramiento', extra);
  if (esDemo) {
    if (!waModal) return;
    $<HTMLTextAreaElement>('#wa-demo-texto', waModal)!.value = texto;
    waModal.showModal();
    return;
  }
  window.open(`https://wa.me/${datos.config.whatsapp}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
}
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLElement>('[data-wa]');
  if (!a || a.dataset.wa === 'pedido') return;
  e.preventDefault();
  abrirWhatsApp(mensajeOrigen(a), a.dataset.wa!, { promotion_id: a.dataset.promoId, item_id: a.dataset.sku });
  if (a.dataset.wa === 'promocion') evento('select_promotion', { promotion_id: a.dataset.promoId });
});
$('[data-copiar]')?.addEventListener('click', async () => {
  const ta = $<HTMLTextAreaElement>('#wa-demo-texto')!;
  try { await navigator.clipboard.writeText(ta.value); } catch { ta.select(); document.execCommand?.('copy'); }
  aviso('Mensaje copiado.');
});

/* ---------- Eventos simples por atributo ---------- */
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLElement>('[data-evento]');
  if (a && !a.dataset.wa) evento(a.dataset.evento!, { enlace: a.getAttribute('href') });
});
const ev = document.body.dataset.eventoPagina;
if (ev) { const { nombre, datos: d } = JSON.parse(ev); evento(nombre, d); }

/* ---------- Promociones caducadas o futuras: se ocultan en el navegador ---------- */
$$<HTMLElement>('[data-hasta]').forEach((el) => {
  if (promoVigente({ desde: el.dataset.desde || '0000-00-00', hasta: el.dataset.hasta! })) return;
  if (el.hasAttribute('data-precio-promo')) {
    // Precio promocional caducado: se vuelve al precio habitual sin esperar a publicar de nuevo la web.
    const base = +el.dataset.base!, kg = +el.dataset.kg!;
    el.innerHTML = `<span class="precio-actual">${euros(base)}</span><span class="precio-kg">${euros(base / kg)}/kg</span>`;
    const f = el.closest<HTMLElement>('[data-ficha]'); if (f) { f.dataset.precio = String(base); const i = $('[data-importe]', f); if (i) i.textContent = euros(base); }
    const t = el.closest<HTMLElement>('[data-prod]'); if (t) t.dataset.precio = String(base);
  } else el.hidden = true;
});

/* ---------- Menú móvil y buscador ---------- */
const menu = $('#menu-principal');
$('[data-toggle-menu]')?.addEventListener('click', (e) => {
  const b = e.currentTarget as HTMLElement; const abierto = b.getAttribute('aria-expanded') === 'true';
  b.setAttribute('aria-expanded', String(!abierto)); document.body.classList.toggle('menu-abierto', !abierto);
});
$('[data-toggle-buscar]')?.addEventListener('click', (e) => {
  const b = e.currentTarget as HTMLElement; const abierto = b.getAttribute('aria-expanded') === 'true';
  b.setAttribute('aria-expanded', String(!abierto)); document.body.classList.toggle('buscar-abierto', !abierto);
  if (!abierto) $<HTMLInputElement>('#q-cab')?.focus();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.body.classList.contains('menu-abierto')) { document.body.classList.remove('menu-abierto'); $('[data-toggle-menu]')?.setAttribute('aria-expanded', 'false'); }
});
void menu;

pintarContadores();

/* Enlaces externos desactivados en la demo (reseñas, Cómo llegar): explican qué harían en la web real */
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLElement>('[data-demo-enlace]');
  if (!a) return;
  e.preventDefault();
  aviso(a.dataset.demoEnlace === 'mapa'
    ? 'Demo: en la web real, «Cómo llegar» abre Google Maps con la ruta hasta la tienda.'
    : 'Demo: en la web real, este botón abre la ficha de Google del establecimiento.');
});
