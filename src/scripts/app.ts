/* Lógica del navegador: carrito, WhatsApp, eventos de analítica y pequeñas interacciones. Sin dependencias. */
import { calcularPedido, euros, kgTxt, promoVigente, precioActual, type Linea, type ProductoLigero, type PromoLigera } from '../lib/precios';

type Datos = {
  productos: Record<string, ProductoLigero>; promos: PromoLigera[];
  config: { entorno: string; whatsapp: string; nombre: string; mensajes: Record<string, string>; especies: Record<string, string> };
  analitica: { ga4: string };
};
const datos: Datos = JSON.parse(document.getElementById('datos-tienda')!.textContent || '{}');
export const D = datos;
const CLAVE = 'agrocentro-pedido-v1';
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
    try { const l = JSON.parse(localStorage.getItem(CLAVE) || '[]'); return Array.isArray(l) ? l.filter((x) => datos.productos[x.sku] && x.cantidad > 0) : []; } catch { return []; }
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
};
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
  const p = l.producto;
  return `<li class="linea" data-linea="${p.sku}">
    <img src="/img/productos/${p.img}-320.webp" alt="" width="64" height="94" loading="lazy" />
    <div class="linea-info">
      <a href="/productos/${p.slug}/" class="linea-nombre">${p.gama} ${p.nombre}</a>
      <span class="linea-meta">${kgTxt(p.kg)} · ${euros(l.precio)}/ud.${l.anterior ? ` <s>${euros(l.anterior)}</s>` : ''}</span>
      <div class="linea-ctrl">
        <div class="cantidad cantidad-sm">
          <button type="button" class="cantidad-btn" data-linea-menos="${p.sku}" aria-label="Quitar una unidad de ${p.gama} ${p.nombre}">−</button>
          <input type="number" min="1" max="99" value="${l.cantidad}" data-linea-qty="${p.sku}" aria-label="Cantidad de ${p.gama} ${p.nombre}" inputmode="numeric" />
          <button type="button" class="cantidad-btn" data-linea-mas="${p.sku}" aria-label="Añadir una unidad de ${p.gama} ${p.nombre}">+</button>
        </div>
        <button type="button" class="linea-quitar" data-linea-quitar="${p.sku}" aria-label="Eliminar ${p.gama} ${p.nombre} del pedido">${compacta ? 'Quitar' : 'Eliminar'}</button>
      </div>
    </div>
    <strong class="linea-importe">${euros(l.importe)}</strong>
  </li>`;
}
function pintarCajon() {
  if (!cajon) return;
  const r = carrito.resumen();
  const cuerpo = $('[data-lista-cajon]', cajon)!;
  cuerpo.innerHTML = r.detalle.length
    ? `<ul class="lineas">${r.detalle.map((l) => lineaHtml(l, true)).join('')}</ul>${r.descuentos.map((d) => `<p class="descuento">${d.promo.titulo}: −${euros(d.importe)}</p>`).join('')}`
    : `<div class="vacio-msg"><p>Tu pedido está vacío.</p><a class="btn btn-rojo" href="/productos/">Ver catálogo</a></div>`;
  $('[data-pie-cajon]', cajon)!.hidden = !r.detalle.length;
  $('[data-total-cajon]', cajon)!.textContent = euros(r.total);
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
  if (o === 'asesoramiento') return plantilla(m.asesoramiento, { especie: el.dataset.especie || 'mis animales' });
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
  if (!promoVigente({ desde: el.dataset.desde || '0000-00-00', hasta: el.dataset.hasta! } as PromoLigera)) el.hidden = true;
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
