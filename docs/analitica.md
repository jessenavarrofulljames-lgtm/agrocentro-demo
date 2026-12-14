# Analítica comercial · v2

Todos los eventos pasan por `evento()` (`src/scripts/app.ts`): se añaden a `window.dataLayer` (y `window.agEventos`) y, solo si GA4 está configurado **y** el visitante acepta cookies, se envían con `gtag`. Sin GA4 no hay cookies ni aviso. Cloudflare Web Analytics (sin cookies) cuenta visitas aparte.

| Evento | Cuándo | Nivel |
|---|---|---|
| (página vista) | Cualquier página | **Visita** |
| view_item_list | Catálogo y páginas de categoría | Interacción: categoría |
| view_item | Ficha de producto | Interacción: producto |
| search | Búsqueda en el catálogo (término y nº de resultados) | Interacción |
| view_promotion / select_promotion | Página de ofertas / clic en una promoción | Interacción |
| add_to_cart / remove_from_cart | Añadir o quitar del pedido | Interacción: carrito |
| begin_checkout | Primer uso del formulario de pedido | Interacción: inicio de solicitud |
| repetir_pedido | «Repetir mi último pedido» | Interacción: recompra |
| descarga_ficha_tecnica | Botón de ficha PDF (solo si existe) | Interacción |
| clic_como_llegar | «Cómo llegar» | Contacto / visita física |
| clic_telefono | Llamar | **Contacto** |
| clic_whatsapp | WhatsApp de producto, promoción, servicios, contacto, cabecera… (con `origen`) | **Contacto** |
| solicitud_asesoramiento | Botones de asesoramiento (con producto si lo hay) | **Solicitud** de consejo |
| solicitud_pedido_whatsapp | «Enviar mi pedido por WhatsApp» (con importe estimado y nº de productos pendientes de valorar) | **Solicitud** de pedido |
| clic_ver_resenas / clic_escribir_resena | Enlaces a Google | Interacción |
| clic_agrogrow | CTA «Quiero una web como esta» (solo demo) | Captación AgroGrow |

## Visita ≠ interacción ≠ solicitud ≠ venta
- Un **clic en WhatsApp** es un contacto, no un pedido.
- Una **solicitud de pedido** es un mensaje preparado; el cliente aún puede no enviarlo o cambiarlo.
- La **venta confirmada** no la puede saber la web (se cierra por WhatsApp o en tienda). Se registra a mano (hoja mensual: solicitudes recibidas → confirmadas → importe) y se compara con `solicitud_pedido_whatsapp`. Nunca contar un clic como venta.

## En GA4 (cuando se configure)
Marcar como eventos clave: `solicitud_pedido_whatsapp`, `solicitud_asesoramiento`, `clic_telefono`, `clic_whatsapp`, `clic_como_llegar`. Los nombres de comercio (`view_item`, `add_to_cart`, `begin_checkout`) siguen el estándar de GA4 para usar sus informes de embudo.
