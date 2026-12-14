# Manual de duplicación y personalización para un cliente nuevo · v2

Objetivo: crear la web de un distribuidor cambiando **solo `cliente/`, imágenes y `wrangler.jsonc`**. El código de `src/` no se modifica (la prueba `pruebas/duplicacion.sh` lo demuestra con un segundo establecimiento ficticio).

## 0. Datos que hay que pedir al cliente
| Bloque | Qué pedir |
|---|---|
| Identidad | Nombre comercial, logotipo (SVG o PNG transparente), color principal y su versión oscura, eslogan |
| Contacto | Teléfono, **WhatsApp Business**, correo, dirección, coordenadas, horario |
| Google | Enlace a su ficha de Google Business Profile y enlace para escribir reseña |
| Legal | Razón social, NIF, domicilio. Textos legales validados por su asesoría |
| Catálogo | Referencias en la plantilla CSV, una imagen por referencia y fichas técnicas del fabricante **autorizadas** (PDF opcional) |
| Fotos | Fachada, interior, mostrador atendiendo, almacén, reparto y equipo (con consentimiento) |
| Servicios y entrega | Servicios que ofrece y zona de reparto |
| Promociones | Campañas reales con fechas y condiciones |

## 1. Duplicar (un repositorio y un entorno por cliente)
1. Crear un repositorio **privado** nuevo (p. ej. `web-agropiensos-lopez`) y copiar este sin `node_modules`, `dist`, `.git` ni `recursos/`.
2. `wrangler.jsonc` → `"name"` del cliente (p. ej. `agropiensos-lopez-pruebas`).
3. Cloudflare → Workers & Pages → Import a repository. Build `npm run build`. Se obtiene una URL `*.workers.dev` de pruebas.

## 2. `cliente/tienda.config.ts`
| Clave | Qué cambiar |
|---|---|
| `entorno` | `'pruebas'` mientras se revisa (noindex, WhatsApp real). `'demo'` solo para demos comerciales (WhatsApp sin enviar). `'produccion'` solo con aprobación |
| `nombre`, `eslogan`, `logo`, `dominio` | Identidad. `logo` vacío = logotipo de texto |
| `colores` | Los del cliente. Comprobar contraste AA del principal con blanco. Nada de la identidad de AgroGrow |
| `contacto`, `horario`, `redes`, `google` | Datos reales. `whatsapp` en formato `34600111222` |
| `categorias` | `activa: true/false`. Preparadas en el comentario: gatos, conejos, pequeños mamíferos, pájaros, accesorios, jardinería, agrícola, complementos, material ganadero (clave = columna `especie`; necesitan foto `cat-<clave>-{480,800}.webp`) |
| `destacados` | 6 SKU para el inicio |
| `fotos` | `fachada`, `cercania`, `preparacion`, `almacen`, `reparto` (nombres de `public/img/fotos/`) |
| `servicios`, `entrega` | Activar y redactar |
| `mensajes` | Plantillas de WhatsApp: producto, promoción, asesoramiento, asesoramiento de producto, pedido |
| `legal`, `seo`, `analitica` | Datos legales, imagen para compartir, GA4 / Cloudflare / Search Console |
| `inicio`, `banners` | Bloques visibles de la Home y su orden; carrusel si hay varios banners |
| `cliente/resenas.ts` | `origen: 'google'` y las reseñas reales de su ficha (con permiso), o `lista: []`. Rellenar `google.fichaUrl` y `google.escribirResenaUrl` |
| `creditos` | **Vaciar para clientes** (`texto`, `ctaTitulo`, `ctaEnlace`…). La banda y el CTA «Quiero una web como esta» son solo de la demo; `npm run check` da error si queda un enlace a AgroGrow en producción |

## 3. Catálogo, promociones y consejos
Ver [manual-mantenimiento.md](manual-mantenimiento.md). Consejos: divulgativos, sin dosis ni recomendaciones técnicas sin validar.

## 4. Imágenes
- Producto: `npm run imagenes -- original.png <clave>` (fondo blanco 4:5, 640/320, transparente para el hero). Revisar denominación y peso del envase antes de asignarla.
- Fotos: `public/img/fotos/<nombre>-<ancho>.webp`. Categorías 480/800 (16:10); fachada y atención 640/1100/1600; hero 960/1600/2200 y `-movil` 480/800.
- Registrar origen y derechos en `docs/fotos.txt`.

## 5. Textos fuera de `cliente/`
`src/pages/nosotros.astro` lleva textos neutros válidos para cualquier agrocentro. Si el cliente quiere su historia, se reescriben ahí (pendiente de pasar a configuración). Textos legales: revisar con el cliente.

## 6. Comprobar
```bash
npm run catalogo:validar
npm run build && npm run check
npm run preview   # en otra terminal: node pruebas/aceptacion.cjs http://localhost:4321
```
`pruebas/aceptacion.cjs` espera el catálogo de la demo; con otro catálogo, usar como guía `pruebas/duplicacion.cjs`, que es genérico.

Prueba de duplicación (copia aislada en `/tmp`, la demo no se toca): `bash pruebas/duplicacion.sh`.

## 7. Paso a producción (solo con aprobación expresa)
Ver [checklist-entrega.md](checklist-entrega.md).
