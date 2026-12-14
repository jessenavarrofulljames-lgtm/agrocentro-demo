# Agrocentro · plantilla «Web con catálogo» (demo AgroGrow)

Web corporativa + catálogo + carrito con pedido por WhatsApp para agrocentros y tiendas de piensos. Estática (Astro), sin base de datos, sin pasarela de pago y sin costes recurrentes. Se publica en Cloudflare (Worker con archivos estáticos).

- **Demo:** https://agrocentro-demo.agrogrow.workers.dev (todo ficticio, no indexable).
- **Datos del cliente:** carpeta `cliente/`. **Diseño y lógica:** carpeta `src/`.
- **Manual para un cliente nuevo:** [`docs/manual-personalizacion.md`](docs/manual-personalizacion.md).
- **Actualizar productos y precios:** [`docs/gestion-catalogo.md`](docs/gestion-catalogo.md).
- **Qué falta:** [`docs/pendientes.md`](docs/pendientes.md).

```bash
npm install
npm run dev               # http://localhost:4321
npm run catalogo:validar  # revisa cliente/catalogo.csv
npm run build && npm run check
```
