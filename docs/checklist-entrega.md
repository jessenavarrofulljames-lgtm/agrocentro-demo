# Checklist de entrega y publicación

## A. Antes de enseñar al cliente (entorno de pruebas)
- [ ] `entorno: 'pruebas'`, URL `*.workers.dev`, noindex activo (meta, `robots.txt`, `_headers`).
- [ ] `creditos` vacío (sin banda ni CTA de AgroGrow) salvo en la demo comercial.
- [ ] Identidad del cliente (logo, colores con contraste AA); nada de la identidad de AgroGrow ni de marcas de terceros sin permiso.
- [ ] Contacto, horario, dirección y coordenadas reales y revisados por el cliente.
- [ ] `npm run catalogo:validar` sin errores; cada imagen comprobada (denominación y peso).
- [ ] Sin composiciones, dosis, alegaciones, reseñas, certificaciones ni datos inventados.
- [ ] Promociones reales con fechas.
- [ ] `cliente/resenas.ts` sin reseñas de muestra (`origen: 'google'` con reseñas reales copiadas con permiso, o lista vacía) y enlaces a la ficha de Google.
- [ ] `npm run build && npm run check` sin errores.
- [ ] Pruebas funcionales en `npm run preview`: carrito, pedido, mensaje de WhatsApp real a un número de prueba, repetir pedido.
- [ ] Móvil y escritorio (320, 375, 390, 430, 768 y 1440 px) sin desbordes; accesibilidad AA (axe).

## B. Paso a producción (solo con aprobación expresa de la dirección y del cliente)
- [ ] Textos legales validados por la asesoría del cliente; IVA confirmado.
- [ ] Derechos de todas las fotos registrados en `docs/fotos.txt`.
- [ ] `entorno: 'produccion'` y `dominio` definitivo.
- [ ] Quitar `X-Robots-Tag: noindex, nofollow` de `public/_headers`.
- [ ] `npm run check` sin errores (bloquea datos ficticios, textos de ejemplo y enlaces de demo).
- [ ] Dominio conectado en Cloudflare, HTTPS activo.
- [ ] Search Console (verificación + sitemap `/sitemap.xml`).
- [ ] Analítica: Cloudflare Web Analytics y, si el cliente lo quiere, GA4 con aviso de cookies.
- [ ] Prueba final en el dominio: pedido real por WhatsApp, llamada, «Cómo llegar».
- [ ] Entregar al cliente: accesos (si aplica), manual de mantenimiento y cómo pedir cambios.

## C. Después
- [ ] Hoja mensual de solicitudes → ventas confirmadas (la web no mide ventas).
- [ ] Revisar promociones caducadas y publicar las nuevas el día que empiezan.
