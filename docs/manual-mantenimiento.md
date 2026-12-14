# Manual de mantenimiento (catálogo, precios y promociones) · v2

Todo lo que cambia en el día a día está en la carpeta `cliente/`. Nadie toca `src/`.

| Qué | Dónde |
|---|---|
| Productos, precios, disponibilidad, imágenes, fichas | `cliente/catalogo.csv` (separador `;`, decimales con coma; se abre con Excel, LibreOffice o Google Sheets) |
| Promociones | `cliente/promociones.ts` |
| Destacados del inicio, categorías, contacto, horario, servicios, mensajes de WhatsApp, fotos | `cliente/tienda.config.ts` |
| Consejos | `cliente/consejos.ts` |
| Opiniones de clientes | `cliente/resenas.ts` (`origen: 'muestra'` solo en la demo; con un cliente, `'google'` y sus reseñas reales copiadas con permiso, o lista vacía) |

Cada cambio subido a `main` se publica solo (Cloudflare Workers Builds, 1-2 min).

> **Sin panel de administración público.** Es la opción de menor coste y riesgo: no hay base de datos, ni contraseñas que robar, ni cuotas. Mantiene AgroGrow con este procedimiento. Si un cliente necesita editar él mismo, se añadiría un panel **con autenticación** (p. ej. Pages CMS con acceso GitHub o Cloudflare Access): no está implementado y no se expone nada sin protección. Tampoco hay conexión con ERP.

## 1. Columnas del catálogo
| Columna | Ejemplo | Notas |
|---|---|---|
| sku | AF-PUESTA-25 | Único. No cambiarlo una vez publicado: lo usan los carritos y «Repetir mi último pedido» guardados en los móviles |
| activo | si / no | `no` oculta la referencia en toda la web (y la quita de carritos guardados) |
| fecha_alta | 2026-09-01 | Ordena «Novedades» |
| especie | avicultura | Clave de una categoría **activa** de `tienda.config.ts` |
| gama | AviFeed | Marca o gama. Filtro «Marca» |
| nombre | Gallinas Puesta | Sin la marca ni el peso |
| formato_kg | 25 | Calcula el €/kg |
| precio | 15,90 | Precio final con IVA. Puede ir vacío si `precio_visible = no` |
| precio_visible | si / no | `no` = «Consultar precio»: se puede añadir al pedido con el importe pendiente de valorar |
| disponibilidad | en_stock / bajo_pedido / agotado | `bajo_pedido` = se prepara por encargo; `agotado` = «No disponible temporalmente» (no se puede añadir; botón de consulta) |
| etapa | Puesta | Filtro «Etapa o finalidad» y subtítulo de la ficha |
| tipo_producto | Pienso completo | Se muestra junto a la categoría |
| descripcion_corta | … | 1 frase. Tarjeta y metadescripción |
| descripcion | … | Texto de la ficha. **Sin alegaciones** (salud, rendimiento, defensas…) salvo las del fabricante validadas |
| caracteristicas | Rasgo 1\|Rasgo 2 | Lista opcional (vacía = no se muestra) |
| imagen | avifeed-puesta-25kg | Clave de `public/img/productos/<clave>.webp` (+ `-640`, `-320`) |
| imagen_estado | definitiva / provisional / gama | `gama` = imagen genérica de la gama (etiqueta visible). En producción, `provisional` y `gama` dan aviso |
| imagenes_extra | /img/productos/x.webp\|… | Galería secundaria |
| composicion, componentes_analiticos, aditivos, modo_empleo | … | **Solo texto del fabricante validado.** Vacío = la sección no aparece |
| ficha_pdf | /docs/fichas/af-puesta.pdf | Solo si el PDF existe en `public/`. El validador lo comprueba. Nunca inventar fichas |
| relacionados | AF-MIXTUR-25\|AF-CRECIM-25 | Hasta 4, **misma especie** (el validador lo comprueba) |

Plantilla de fila: [`plantilla-catalogo.csv`](plantilla-catalogo.csv).

## 2. Modos de precio
| Modo | Cómo se configura |
|---|---|
| Fijo | `precio` + `precio_visible = si` |
| Promocional | promoción `tipo: 'precio'` con `precios: { SKU: nuevo }` (se tacha el habitual) |
| Por volumen | promoción `tipo: 'volumen'` |
| Consultar precio | `precio_visible = no` |
| Bajo pedido | `disponibilidad = bajo_pedido` (compatible con cualquier precio) |
| No disponible temporalmente | `disponibilidad = agotado` |

El carrito separa: subtotal con precio, productos pendientes de valorar, descuentos e **importe estimado conocido**. Si hay algo pendiente, nunca muestra ese importe como total final.

## 3. Promociones (`cliente/promociones.ts`)
Campos: `id`, `activa`, `titulo`, `etiqueta`, `especie`, `desde`/`hasta` (AAAA-MM-DD), `tipo` (`precio` / `volumen` / `informativa`), `resumen`, `condiciones`, `precios`, `skus`, `gamas`, `excluidos`, `minUnidades`, `descuentoPct`, `acumulable`, `textoDescuento` (texto en carrito y WhatsApp), `grupo` (texto del aviso «Añade N saco(s) más de… »), `saco`/`foto` (imagen), `destacada`, `premium`.

- **Caducidad:** pasada la fecha `hasta`, la promoción desaparece y los precios vuelven al habitual **sin volver a publicar** (lo comprueba el navegador).
- **Inicio futuro:** una promoción con `desde` posterior a la última publicación no aparece hasta que se vuelve a publicar la web. Programar una publicación ese día (cualquier commit) o publicarla con `desde` = hoy.
- Ejemplo de volumen con exclusión: `gamas: ['RumiFeed'], excluidos: ['RF-MILK-25'], minUnidades: 10, descuentoPct: 4`.
- `acumulable: false` = los productos que ya tienen precio promocional no suman para el descuento por volumen.

## 4. Imágenes de producto
```bash
npm run imagenes -- recursos/originales/mockup.png avifeed-puesta-25kg   # añade --fondo-gris si el fondo no es blanco
```
Genera fondo blanco, 1000×1250 (4:5) centrado sin deformar, versiones 640/320 y recortes transparentes para el hero. **Antes de asignarla, comprobar que el envase dice la denominación y el peso de la fila del CSV.** Sin ® ni marcas reales.

## 5. Tareas habituales
- **Crear producto:** fila nueva + imágenes + validar.
- **Cambiar precio, descripción o disponibilidad:** editar la celda.
- **Retirar:** `activo = no` (mejor que borrar la fila).
- **Destacados del inicio:** `destacados` en `tienda.config.ts` (6 SKU, en orden).
- **Categorías:** `categorias[].activa` en `tienda.config.ts`.
- **Importar desde Excel:** pegar filas respetando las 24 columnas → validar.

## 6. «Repetir mi último pedido»
Se guarda en el móvil del cliente al enviar el pedido (localStorage, sin registro). Al repetirlo, la web recalcula precios, disponibilidad y promociones actuales, avisa de lo retirado o no disponible y pide revisar: nunca se envía solo. Por eso no se debe reutilizar un SKU para otro producto.

## 7. Antes de subir
```bash
npm run catalogo:validar   # errores bloqueantes y avisos
npm run build && npm run check
```
