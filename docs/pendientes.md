# Recursos y funcionalidades pendientes (v0.1 · 14/12/2026)

## 1. Imágenes individuales de producto (16) — el catálogo NO está terminado hasta tenerlas
Ahora cada ficha usa la imagen de su gama (etiqueta «Imagen de la gama» y aviso en la ficha).

**Especificación de cada imagen:** PNG con fondo blanco o transparente, saco de frente, iluminación de estudio, **1000 × 1470 px mínimo** (proporción 2:3), con nombre de la gama, denominación del producto, animal y peso **correctos**. Sin ®, sin logotipos de marcas reales y sin alegaciones nutricionales no verificadas. Al recibirlas: recortar, generar `<clave>-{320,640,1000}.webp`, poner la clave en la columna `imagen` y `imagen_definitiva = si`.

| SKU | Producto | Archivo a entregar | Imagen actual | Aviso |
|---|---|---|---|---|
| RF-VACMAN-25 | RumiFeed Vacuno mantenimiento 25 kg | `rumifeed-rf-vacman-25.png` | Provisional de la gama RumiFeed |  |
| RF-TERCRE-25 | RumiFeed Terneros crecimiento 25 kg | `rumifeed-rf-tercre-25.png` | Provisional de la gama RumiFeed |  |
| RF-OVICAP-25 | RumiFeed Ovino y caprino 25 kg | `rumifeed-rf-ovicap-25.png` | Provisional de la gama RumiFeed |  |
| RF-PORCEB-25 | RumiFeed Porcino cebo 25 kg | `rumifeed-rf-porceb-25.png` | Provisional de la gama RumiFeed |  |
| AF-GALPON-25 | AviFeed Gallinas ponedoras 25 kg | `avifeed-af-galpon-25.png` | Provisional de la gama AviFeed |  |
| AF-PONPRE-20 | AviFeed Ponedoras Premium 20 kg | `avifeed-af-ponpre-20.png` | Provisional de la gama AviFeed | El mockup de la gama pone 25 kg; el producto es de 20 kg |
| AF-POLINI-10 | AviFeed Pollitos iniciación 10 kg | `avifeed-af-polini-10.png` | Provisional de la gama AviFeed | El mockup de la gama pone 25 kg; el producto es de 10 kg |
| AF-POLCRE-25 | AviFeed Pollos crecimiento 25 kg | `avifeed-af-polcre-25.png` | Provisional de la gama AviFeed |  |
| EF-MANT-20 | EquiFeed Equino mantenimiento 20 kg | `equifeed-ef-mant-20.png` | Provisional de la gama EquiFeed |  |
| EF-SPORT-20 | EquiFeed Equino Sport 20 kg | `equifeed-ef-sport-20.png` | Provisional de la gama EquiFeed |  |
| EF-SENIOR-20 | EquiFeed Equino Senior 20 kg | `equifeed-ef-senior-20.png` | Provisional de la gama EquiFeed |  |
| EF-FIBRA-15 | EquiFeed Equino Fibra 15 kg | `equifeed-ef-fibra-15.png` | Provisional de la gama EquiFeed | El mockup de la gama pone 20 kg; el producto es de 15 kg |
| CF-ADPOL-15 | CanFeed Adulto pollo y arroz 15 kg | `canfeed-cf-adpol-15.png` | Provisional de la gama CanFeed |  |
| CF-ADSAL-12 | CanFeed Adulto salmón 12 kg | `canfeed-cf-adsal-12.png` | Provisional de la gama CanFeed | El mockup de la gama pone 15 kg; el producto es de 12 kg |
| CF-PUPPY-12 | CanFeed Puppy 12 kg | `canfeed-cf-puppy-12.png` | Provisional de la gama CanFeed | El mockup de la gama pone 15 kg; el producto es de 12 kg |
| CF-ALTEN-15 | CanFeed Alta energía 15 kg | `canfeed-cf-alten-15.png` | Provisional de la gama CanFeed |  |

## 2. Observaciones sobre los mockups recibidos
- **Símbolo ®** en RumiFeed, EquiFeed y CanFeed: en la demo se ha retocado (borrado) en las copias web. Los mockups definitivos deben venir sin él.
- **Alegaciones**: EquiFeed («Rendimiento y vitalidad», «Bienestar diario», «Alimentación completa») y CanFeed («Defensas naturales», «Piel y pelo sano», «Vitalidad», «Alimento completo y equilibrado»). Se mantienen solo en la demo como imagen provisional; los definitivos deberían ir sin ellas o con alegaciones verificadas.
- **Pesos**: varios productos tienen un formato distinto al del mockup de su gama (ver tabla).
- Las imágenes de categoría **Avicultura** y **Perros** son recortes del propio envase (provisional). Faltan fotografías reales de gallinas y de un perro.

## 3. Fotografías del establecimiento (las aporta cada cliente)
| Uso | Archivo | Tamaño recomendado |
|---|---|---|
| Exterior de la tienda (Ubicación, Nosotros) | `exterior-{640,1100}.webp` | 1600 × 1200 (4:3) |
| Mostrador con trabajadores atendiendo a un cliente (bloque «Mucho más que una tienda de piensos») | `cercania-mostrador-{640,1100}.webp` | 1600 × 1200 (4:3). Ahora: foto ilustrativa de almacén |
| Interior / almacén | `almacen-{640,1100}.webp` | 1600 × 1200 |
| Equipo (con consentimiento) | `equipo-<nombre>-600.webp` | 800 × 800 (1:1) |
| Gallinas (categoría y consejos) | `cat-avicultura-{480,800}.webp` | 1600 × 1000 (16:10) |
| Perro (categoría y consejos) | `cat-perros-{480,800}.webp` | 1600 × 1000 (16:10) |
| Fotos del alimento (gránulo, textura) | en `imagenes_extra` | 1000 × 1000 |

## 4. Funcionalidades: operativo vs. preparado
| Función | Estado |
|---|---|
| Catálogo, filtros, buscador, ordenación, fichas, carrito con persistencia, promociones por precio y volumen, mensaje de WhatsApp | **Operativo** |
| WhatsApp Click to Chat | **Operativo** en cuanto se pone el número (`contacto.whatsapp`) y `entorno` ≠ `demo`. En la demo muestra y copia el mensaje |
| Eventos de analítica (`dataLayer`) | **Operativo** (se registran); no se envían a ningún sitio hasta configurar GA4 |
| Google Analytics 4 + aviso de cookies | **Preparado**: se activa al poner `analitica.ga4` |
| Cloudflare Web Analytics (sin cookies) | **Preparado**: `analitica.cloudflare` |
| Search Console | **Preparado**: `analitica.searchConsole` + dominio definitivo |
| Reseñas de Google | **Preparado**: enlaces a la ficha y a «escribir reseña». Mostrar reseñas reales requiere copiarlas con permiso o un widget (posible coste): pendiente de decidir |
| Mapa real | **Preparado**: «Cómo llegar» abre Google Maps con las coordenadas. El mapa embebido se deja dibujado (sin cookies ni coste); decidir por cliente |
| Gestión del catálogo | **Operativo** por procedimiento CSV (AgroGrow). Panel para el cliente (p. ej. Pages CMS con acceso GitHub) **no implementado**: fase posterior |
| Textos de «Quiénes somos» y equipo en configuración | Pendiente (hoy en `src/pages/nosotros.astro`) |
| WhatsApp Business Platform (API, catálogo, automatizaciones) | **No incluido** (implica costes). La arquitectura centraliza los mensajes para integrarlo después |
| Pago online, cuentas de usuario | **Fuera de alcance** por decisión de producto |

## 5. Validaciones pendientes antes de usarla con un cliente real
- Textos legales (aviso legal, privacidad, cookies, condiciones de pedido y desistimiento) con la asesoría del cliente.
- Tipos de IVA por producto (piensos de ganadería y alimento de mascotas pueden tributar distinto): los precios se muestran con IVA incluido; confirmar con la gestoría del cliente.
- Promociones reales y sus condiciones.
- Fotos de esta demo: propias o generadas con IA aportadas por la dirección de AgroGrow (ver `docs/fotos.txt`).
