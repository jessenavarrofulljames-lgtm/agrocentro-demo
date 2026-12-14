# Manual de personalización para un cliente nuevo

Objetivo: crear la web de un distribuidor cambiando **solo datos, imágenes y configuración**. El código de `src/` no se modifica.

## 0. Antes de empezar (datos que hay que pedir al cliente)
| Bloque | Qué pedir |
|---|---|
| Identidad | Nombre comercial, logotipo (SVG o PNG transparente), color principal y su versión oscura, eslogan |
| Contacto | Teléfono, número de **WhatsApp Business**, correo, dirección, coordenadas (Google Maps → clic derecho), horario |
| Google | Enlace a su ficha de Google Business Profile y enlace para escribir reseña |
| Legal | Razón social, NIF, domicilio, datos registrales. Validar los textos legales con su asesoría |
| Catálogo | Hasta 50 referencias en la plantilla CSV, con fotos individuales y fichas técnicas del fabricante **autorizadas** |
| Fotos | Exterior, mostrador/interior, equipo (con consentimiento) y, si los tiene, animales de clientes con permiso |
| Servicios | Cuáles ofrece de la lista (asesoramiento, recogida, reparto, encargos, etc.) y zona de reparto |
| Promociones | Campañas reales, con fechas y condiciones |

## 1. Duplicar la plantilla (un repositorio y un entorno por cliente)
1. En GitHub, crear un repositorio **privado** nuevo con el nombre del cliente (p. ej. `web-agropiensos-lopez`). Cada cliente tiene el suyo: no se comparten datos ni accesos.
2. Copiar el contenido de `agrocentro-demo` (sin `node_modules` ni `dist`).
3. En `wrangler.jsonc`, cambiar `"name"` por el del cliente (p. ej. `agropiensos-lopez-pruebas`).
4. En Cloudflare → Workers & Pages → Create → Import a repository → elegir el repositorio. Build: `npm run build`. Se obtiene una URL `*.workers.dev` de pruebas.

## 2. Configurar el establecimiento — `cliente/tienda.config.ts`
- `entorno`: `'pruebas'` mientras se revisa (noindex, pero WhatsApp real). `'produccion'` solo con aprobación.
- `nombre`, `eslogan`, `logo` (ruta en `public/`, p. ej. `/logo.svg`; vacío = logotipo de texto), `dominio`.
- `colores`: el rojo es el de la demo; cada cliente pone los suyos (comprobar contraste AA del color principal con blanco).
- `contacto`: teléfono, `whatsapp` en formato `34600111222`, dirección y coordenadas.
- `horario`, `redes`, `google`.
- `categorias`: activar/quitar especies y sus textos. La `clave` debe coincidir con la columna `especie` del CSV.
- `servicios`: `activo: true/false`.
- `entrega`: recogida y/o reparto con sus textos.
- `mensajes`: plantillas de WhatsApp por origen.
- `legal`, `seo`, `analitica`, `inicio` (bloques visibles de la Home), `banners` (uno = estático; varios = carrusel) y `creditos`.

## 3. Catálogo, promociones y consejos
- Productos: ver [gestion-catalogo.md](gestion-catalogo.md).
- Promociones: `cliente/promociones.ts` (activa, fechas, tipo precio/volumen/informativa, condiciones).
- Consejos: `cliente/consejos.ts`. Divulgativos y prudentes; nada de dosis ni recomendaciones concretas sin validación técnica.

## 4. Imágenes
- Sacos/productos: `public/img/productos/<clave>-320.webp`, `-640.webp` y `-1000.webp`, fondo transparente o blanco, proporción ~2:3 (p. ej. 1000×1470). La columna `imagen` del CSV es la `<clave>`.
- Fotos: `public/img/fotos/<nombre>-<ancho>.webp`. Las categorías usan 480 y 800 px (16:10); el hero 960/1600/2200 (16:7) y `-movil` 480/800 (3:4).
- Registrar origen y derechos en `docs/fotos.txt`. Sin fotos de terceros sin licencia.

## 5. Textos que hay que reescribir
- `src/pages/nosotros.astro` contiene los textos de ejemplo marcados como «[Texto de ejemplo]». Es la única página con texto propio del cliente fuera de `cliente/`: sustituir los párrafos y el equipo (pendiente de pasar a configuración, ver pendientes).
- Textos legales: revisar con el cliente.

## 6. Comprobar y publicar
```bash
npm run catalogo:validar
npm run build && npm run check
npm run preview   # y en otra terminal: node pruebas/aceptacion.cjs http://localhost:4321
```
Las pruebas de aceptación esperan el catálogo de la demo (16 productos); al cambiar el catálogo hay que ajustar los recuentos esperados.

## 7. Paso a producción (solo con aprobación)
1. `entorno: 'produccion'` y `dominio` definitivo.
2. Quitar la línea `X-Robots-Tag: noindex, nofollow` de `public/_headers`.
3. `npm run check` debe pasar sin errores (bloquea datos ficticios, imágenes provisionales y textos de ejemplo).
4. Conectar el dominio en Cloudflare, dar de alta Search Console (`analitica.searchConsole`) y, si el cliente lo quiere, GA4 (`analitica.ga4`, activa el aviso de cookies).
