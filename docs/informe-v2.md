# Informe final · Agrocentro demo V2 (14/12/2026)

**Publicada en:** https://agrocentro-demo.agrogrow.workers.dev (entorno `demo`, noindex). Sin dominio ni producción. La web de AgroGrow y El Mirador del Dulce no se han tocado.

## Qué cambia respecto a la V1
- **Catálogo nuevo de 16 referencias** con los precios de demostración pedidos; referencias antiguas retiradas (redirecciones 301 a sus equivalentes).
- **Imágenes individuales** sobre blanco 4:5 (`object-fit: contain`): 11 definitivas, 3 provisionales sin marca de gama (Mixtura, Vacuno, Ovino, aprobado) y 2 con imagen de gama (Milk y Maintenance, por decisión de la dirección).
- **Categorías** Rumiantes, Avicultura, Caballos y Mascotas, activables por configuración, con 9 futuras preparadas.
- **Inicio:** hero con un saco por gama, 6 destacados configurables, bloque de cercanía con la foto de atención en mostrador (logos de AgroGrow borrados) y fachada en Ubicación.
- **Fichas:** migas, marca, categoría, SKU, formato, precio con IVA, €/kg, disponibilidad, cantidad e importe, promoción, «Añadir a mi pedido», WhatsApp, recogida/reparto, zoom, ficha PDF solo si existe, secciones técnicas vacías ocultas con una nota discreta, 4 relacionados de la misma especie y bloque «¿Necesitas ayuda para elegir el alimento adecuado?» con el producto en el mensaje.
- **6 modos de precio** (fijo, promocional, volumen, consultar, bajo pedido, no disponible). El carrito separa subtotal, pendientes de valorar, descuentos e importe estimado; nunca da un parcial como total.
- **4 promociones de demostración** con caducidad automática, exclusiones (Milk) y aviso de upsell («Añade 1 saco más de AviFeed y consigue un 5 % de descuento»).
- **Repetir mi último pedido** (localStorage): recalcula, avisa de lo retirado y pide revisar; no envía nada.
- **Mensaje de WhatsApp** con el formato pedido (líneas, subtotal, descuento, total estimado). En demo se muestra y copia.
- **Banda superior** «Web de demostración desarrollada por AgroGrow» y **CTA de pie** «Quiero una web como esta» → web de pruebas de AgroGrow.
- **Opiniones de clientes (añadido a petición de la dirección):** 6 reseñas de muestra con estrellas, etiquetadas una a una y con aviso de que no son de clientes reales; sin logo de Google ni nota media. Preparado para cambiar a las reseñas reales de la ficha de Google de cada cliente.
- Fuera de ese bloque, sin datos inventados: ni reseñas reales, ni certificaciones, ni años, ni composiciones. Teléfono y dirección son marcadores evidentes (600 000 000, Calle del Ejemplo).

## Pruebas realizadas (todas ejecutadas en local, `npm run preview`)
| Prueba | Resultado |
|---|---|
| Validador de catálogo | Sin errores (avisos: información técnica e imágenes provisionales) |
| Build + check de contenido | 36 páginas, sin errores |
| Aceptación (Playwright) | **67/67** (`pruebas/resultados.json`): catálogo, filtros, buscador, fichas, carrito, 6 modos de precio, promociones y caducidad, upsell, repetir pedido, mensaje de WhatsApp, eventos, noindex, redirecciones, sin desbordes en 320/375/390/430/768/1440 |
| Duplicación en entorno independiente | **14/14** (`pruebas/resultados-duplicacion.json`): segundo cliente ficticio con otro color, logo, categorías y catálogo, `src/` idéntico, demo intacta |
| Accesibilidad axe (WCAG 2.1 AA) | 0 incidencias en 12 páginas a 390 y 1440 px, carrito y cajón incluidos |
| Lighthouse móvil | Inicio 88, ficha 97, catálogo 95; accesibilidad y buenas prácticas 100 |
| Lighthouse escritorio | 99-100 |
| SEO Lighthouse | 66-69 **solo** por el noindex (efectivo en meta, robots.txt y cabecera) |

## Entregables
Configuración `cliente/tienda.config.ts` · CSV `cliente/catalogo.csv` y `docs/plantilla-catalogo.csv` · `docs/manual-mantenimiento.md` · `docs/manual-duplicacion.md` · `docs/analitica.md` · `docs/pendientes.md` · `docs/fotos.txt` · `docs/estimacion-horas.md` (14,5 h, hipótesis) · `docs/checklist-entrega.md` · capturas e imagen de presentación en la carpeta del proyecto `agrocentro-demo/v2/capturas/`.

## Pendiente
Ver `docs/pendientes.md`: imágenes de Milk y Maintenance, versiones con marca de Mixtura/Vacuno/Ovino, derechos de las fotos de fachada, atención y reparto, fotos de gallinas y perro, fichas técnicas, panel con autenticación (no implementado) e integración en la web de AgroGrow (no tocada, pendiente de autorización).

## Cierre (14/12/2026, tras la auditoría de la dirección)
- **/ofertas/**: la versión publicada ya mostraba las 4 promociones V2 (comprobado en vivo a las 11:36). La vista con contenido V1 corresponde a una copia anterior al despliegue de las 11:22 (caché del navegador). El HTML se sirve con `max-age=0, must-revalidate`, así que una recarga basta. Catálogo y promociones salen de una única fuente: `cliente/catalogo.csv` y `cliente/promociones.ts`, usadas por todas las páginas, el carrito y el mensaje de WhatsApp.
- **Milk y Maintenance**: mockups individuales aportados por la dirección a las 11:59 e incorporados (RumiFeed Milk «Ternero» 25 kg, EquiFeed Maintenance «Caballo» 20 kg). La descripción de Milk no añade indicaciones de uso ni especies de destino. Las 16 referencias tienen ya imagen propia (3 provisionales sin marca de gama).
- **16 envases revisados**: denominación y formato coinciden con cada ficha. Colores por gama correctos salvo dos provisionales: Mixtura (rojo/beige) y Ovino (naranja/amarillo), además de Vacuno, sin marca de gama.
- **Fotografías**: todas cargan; sin logotipos de Nanta, Pavo, Arion ni otras marcas reales reconocibles (la fachada solo lleva Agrocentro, EquiFeed y CanFeed, ficticias).
- **Almacenamiento local**: al cargar se eliminan las referencias que ya no existen del carrito y del último pedido (se avisa al repetirlo).
- **Pruebas sobre la web publicada**: aceptación 67/67; 34 rutas del sitemap con 200 en móvil y escritorio; axe AA 0 incidencias en las 34 rutas a 390 y 1440 px; 0 imágenes rotas; 0 errores de consola; 0 cookies; cabecera noindex en las 68 respuestas.
- **Lighthouse en vivo** (rendimiento / accesibilidad / buenas prácticas / SEO): inicio móvil 98/100/100/69 (LCP 2,4 s), escritorio 100/100/100/69; catálogo, ficha Grain Free y ofertas 100/100/100 en móvil y escritorio. SEO 66-69 solo por el noindex de la demo.
