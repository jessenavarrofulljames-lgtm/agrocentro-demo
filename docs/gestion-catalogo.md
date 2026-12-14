# Gestión del catálogo (procedimiento de actualización)

El catálogo vive en **un único archivo**: `cliente/catalogo.csv` (separador `;`, decimales con coma). Se puede abrir y editar con Excel, LibreOffice o Google Sheets. Al guardar y subir el cambio, la web se regenera sola (Cloudflare, cada push a `main`).

> Decisión de arquitectura: no hay panel de administración público. Es la opción de menor coste y riesgo (nada que hackear, sin base de datos, sin cuotas). El mantenimiento lo hace AgroGrow con este procedimiento. Un panel con acceso protegido para el cliente queda preparado como fase posterior (ver pendientes).

## Columnas
| Columna | Ejemplo | Notas |
|---|---|---|
| sku | AF-GALPON-25 | Único. No cambiarlo una vez publicado (lo usan los pedidos guardados) |
| activo | si / no | `no` oculta la referencia en toda la web |
| destacado | si / no | Aparece en «Productos destacados» del inicio (máx. 6) |
| fecha_alta | 2026-11-20 | Ordena «Novedades» |
| especie | avicultura | Debe existir en `categorias` de `tienda.config.ts` |
| gama | AviFeed | Marca/gama. Es el filtro «Marca» |
| nombre | Gallinas ponedoras | Sin la marca |
| formato_kg | 25 | Peso del envase; calcula €/kg |
| precio | 15,90 | Precio final con IVA |
| disponibilidad | en_stock / bajo_pedido / agotado | `agotado` desactiva «Añadir» |
| etapa | Puesta | Filtro «Etapa o finalidad» |
| descripcion_corta | … | 1 frase. Tarjeta, ficha y metadescripción |
| descripcion | … | Pestaña «Descripción» |
| imagen | avifeed | Clave del archivo `public/img/productos/<clave>-{320,640,1000}.webp` |
| imagen_definitiva | si / no | `no` muestra «Imagen de la gama»; `npm run check` bloquea producción |
| imagenes_extra | /img/productos/x-1000.webp\|… | Imágenes secundarias de la galería |
| composicion, componentes_analiticos, modo_empleo | … | **Solo texto del fabricante validado.** Vacío = «Información técnica pendiente de incorporar» |
| documentacion_url | /docs/ficha.pdf | PDF de la ficha técnica (en `public/docs/`) |
| relacionados | AF-PONPRE-20\|AF-POLINI-10 | Venta cruzada, **misma especie** (el validador lo comprueba) |

## Tareas habituales
- **Crear producto:** añadir una fila (copiar la plantilla `docs/plantilla-catalogo.csv`), subir sus 3 imágenes y validar.
- **Editar / cambiar precio / descripción / disponibilidad:** cambiar la celda.
- **Activar o desactivar:** columna `activo`.
- **Destacados:** columna `destacado`.
- **Categorías:** `categorias` en `tienda.config.ts`.
- **Promociones:** `cliente/promociones.ts` (fechas `desde`/`hasta`; fuera de fecha se ocultan solas).
- **Horarios y contacto:** `tienda.config.ts`.
- **Importar un catálogo:** pegar las filas en el CSV respetando las columnas → `npm run catalogo:validar`.
- **Exportar:** el CSV ya es la exportación (se puede descargar del repositorio).

## Antes de subir
```bash
npm run catalogo:validar   # errores bloqueantes y avisos
npm run build && npm run check
```
