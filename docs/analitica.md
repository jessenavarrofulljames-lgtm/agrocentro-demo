# Analítica comercial

Todos los eventos pasan por una única función (`evento()` en `src/scripts/app.ts`) que los añade a `window.dataLayer` y, si GA4 está configurado y aceptado, los envía con `gtag`.

| Evento | Cuándo | Significado |
|---|---|---|
| view_item_list | Catálogo y páginas de especie | Visita a categoría |
| view_item | Ficha de producto | Visualización de producto |
| search | Búsqueda en el catálogo | Término y nº de resultados |
| view_promotion / select_promotion | Página de ofertas / clic en una promoción | Interés en campañas |
| add_to_cart / remove_from_cart | Añadir o quitar | Carrito |
| begin_checkout | Primer foco en el formulario del pedido | Inicio de solicitud |
| solicitud_pedido_whatsapp | Clic en «Enviar mi pedido por WhatsApp» | **Solicitud** de pedido (no venta) |
| clic_whatsapp | Cualquier otro botón de WhatsApp (origen: producto, promoción, general) | Contacto |
| solicitud_asesoramiento | Botones de asesoramiento | Petición de consejo |
| clic_telefono / clic_como_llegar | Llamar / Cómo llegar | Contacto y visita |

**Ventas confirmadas:** la web no puede saberlo (se cierran por WhatsApp). Se registran a mano por el establecimiento o AgroGrow (p. ej. hoja mensual: solicitudes recibidas → confirmadas → importe), y se comparan con `solicitud_pedido_whatsapp`. Nunca contar un clic como venta.

**Consentimiento:** sin GA4 configurado no hay cookies ni aviso. Con GA4, el script solo se carga tras «Aceptar». Cloudflare Web Analytics no usa cookies.
