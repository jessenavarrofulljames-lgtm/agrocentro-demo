# agrocentro-demo · plantilla «Web con catálogo» de AgroGrow

Plantilla maestra (Astro estático) para webs de agrocentros con catálogo, carrito y pedido por WhatsApp. Esta copia es la **demo comercial**: establecimiento «Agrocentro» ficticio.

## Reglas que no se rompen
- Proyecto independiente: no tocar `agrogrow-web`, la web de pruebas de AgroGrow ni El Mirador del Dulce. Las webs de clientes no heredan la identidad de AgroGrow.
- Publicar solo en `agrocentro-demo.agrogrow.workers.dev` con `entorno: 'demo'` (noindex, banda de demo, WhatsApp sin enviar). Nada de dominios ni producción sin aprobación expresa de Jesse.
- Sin costes recurrentes ni servicios de pago sin aprobación.
- Nada inventado: ni clientes, ni reseñas, ni puntuaciones, ni composiciones, porcentajes, dosis o alegaciones nutricionales. Si no hay ficha técnica validada: «Información técnica pendiente de incorporar».
- Nanta solo como referencia sectorial: ni su nombre, ni logos, ni rojo #F32837, ni Rubik, ni productos. Tampoco Camper, Pavo, Arion u otras marcas reales.
- Recomendaciones cruzadas solo dentro de la misma especie.
- El nombre de Jesse no aparece en la web.

## Dónde está cada cosa
- `cliente/`: TODO lo que cambia por cliente (config, catálogo CSV, promociones, consejos). `src/` no se toca para un cliente nuevo.
- `public/img/productos/` (sacos, `<clave>-{320,640,1000}.webp`) y `public/img/fotos/`.
- `docs/`: manual de duplicación, manual de mantenimiento, plantilla CSV, pendientes, analítica, fotos, horas, checklist de entrega, informe V2.
- `scripts/imagenes-producto.py` (`npm run imagenes -- original.png clave`): imagen de producto sobre blanco 4:5. Revisar denominación y peso del envase antes de asignarla.
- `pruebas/aceptacion.cjs`: pruebas de aceptación con Playwright. `pruebas/duplicacion.sh`: segundo cliente ficticio en copia aislada.

## Cómo trabajar
1. `npm install`, `npm run dev`.
2. Antes de subir: `npm run catalogo:validar && npm run build && npm run check`, y `node pruebas/aceptacion.cjs http://localhost:4321` con `npm run preview` abierto.
3. Comprobar 320, 390 y 1440 px sin desbordes y accesibilidad AA.
4. Cada push a `main` se publica en la URL demo.
