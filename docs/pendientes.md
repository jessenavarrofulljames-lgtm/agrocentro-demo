# Pendientes y estado de la plantilla · v2 (14/12/2026)

## 1. Imágenes de producto
| SKU | Producto | Estado | Qué falta |
|---|---|---|---|
| RF-MILK-25 | RumiFeed Milk 25 kg | Imagen de la gama RumiFeed, sin aviso visible (decisión de la dirección, 14/12) | Opcional: mockup individual |
| EF-MAINT-20 | EquiFeed Maintenance 20 kg | Imagen de la gama EquiFeed, sin aviso visible (decisión de la dirección, 14/12) | Opcional: mockup individual |
| AF-MIXTUR-25 | AviFeed Mixtura de Cereales 25 kg | Provisional | Envase sin la marca AviFeed y en rojo/beige, no en amarillo |
| RF-VACUNO-25 | RumiFeed Vacuno 25 kg | Provisional | Envase sin la marca RumiFeed |
| RF-OVINO-25 | RumiFeed Ovino 25 kg | Provisional | Envase sin la marca RumiFeed y en naranja/amarillo, no en verde |
Las otras 11 referencias tienen imagen individual revisada (denominación y peso coinciden con el catálogo).

## 2. Fotografías
- Derechos de `fachada`, `reparto` y `atencion` por confirmar (ver `docs/fotos.txt`). Son ilustrativas del establecimiento ficticio.
- Faltan fotos reales de: interior con lineales (sin marcas), preparación de pedidos, gallinas (categoría Avicultura) y perro (categoría Mascotas). Hoy Avicultura y Mascotas usan recortes de envase.
- Para un cliente real: sus propias fotos (fachada, interior, equipo con consentimiento).

## 3. Contenido
- Información técnica (composición, analíticos, aditivos, modo de empleo) y fichas PDF: ninguna. Las secciones vacías no se muestran; solo una nota discreta. No se inventan.
- RumiFeed Milk: sin indicaciones de uso, dosis ni especies de destino concretas hasta tener documentación técnica.
- Textos de «Quiénes somos» en `src/pages/nosotros.astro` (neutros); pendiente de pasarlos a configuración.
- Textos legales genéricos: validar con la asesoría de cada cliente. IVA por producto: confirmar con su gestoría (precios mostrados con IVA incluido).

## 4. Funcionalidades: operativo vs. preparado
| Función | Estado |
|---|---|
| Catálogo, filtros, buscador, fichas, carrito persistente, 6 modos de precio, promociones con caducidad automática, aviso de upsell, repetir último pedido, mensajes de WhatsApp | **Operativo** |
| WhatsApp Click to Chat | **Operativo** al poner `contacto.whatsapp` y `entorno` ≠ `demo` (en la demo muestra y copia el mensaje) |
| Eventos de analítica | **Operativo** en `dataLayer`; GA4 **preparado** (`analitica.ga4`, activa el aviso de cookies) |
| Cloudflare Web Analytics, Search Console | **Preparado** |
| Reseñas | Demo: 6 **reseñas de muestra** etiquetadas (`cliente/resenas.ts`, `origen: 'muestra'`). Cliente real: `origen: 'google'` con sus reseñas copiadas con permiso + enlaces a su ficha. `npm run check` impide publicar las de muestra en producción. Widget automático: posible coste, solo con aprobación |
| Mapa | «Cómo llegar» abre Google Maps; mapa embebido dibujado (sin cookies ni coste) |
| Panel de gestión para el cliente | **No implementado.** Si se hace, con autenticación (Pages CMS + GitHub o Cloudflare Access) |
| Promoción con inicio futuro | Requiere volver a publicar ese día (la caducidad sí es automática) |
| WhatsApp Business Platform (API), pago online, cuentas de usuario, ERP | **Fuera de alcance** (costes o decisión de producto) |

## 5. Pendiente de la dirección de AgroGrow
- Aprobar la V2.
- Decidir si se integra en la web de AgroGrow (capturas preparadas en la carpeta del proyecto; la web de AgroGrow **no** se ha tocado).
- Mockups de Milk y Maintenance, y versiones de Mixtura, Vacuno y Ovino con marca, si se quieren definitivas.
