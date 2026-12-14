# Agrocentro · plantilla «Web con catálogo» (demo AgroGrow)

Web corporativa + catálogo + carrito con pedido por WhatsApp para agrocentros y tiendas de piensos. Estática (Astro), sin base de datos, sin pasarela de pago y sin costes recurrentes. Se publica en Cloudflare (Worker con archivos estáticos).

- **Demo:** https://agrocentro-demo.agrogrow.workers.dev (todo ficticio, no indexable).
- **Datos del cliente:** carpeta `cliente/`. **Diseño y lógica:** carpeta `src/`.
- **Duplicar para un cliente nuevo:** [`docs/manual-duplicacion.md`](docs/manual-duplicacion.md).
- **Mantenimiento (productos, precios, promociones):** [`docs/manual-mantenimiento.md`](docs/manual-mantenimiento.md).
- **Entrega y publicación:** [`docs/checklist-entrega.md`](docs/checklist-entrega.md). **Horas estimadas:** [`docs/estimacion-horas.md`](docs/estimacion-horas.md).
- **Analítica:** [`docs/analitica.md`](docs/analitica.md). **Qué falta:** [`docs/pendientes.md`](docs/pendientes.md). **Informe V2:** [`docs/informe-v2.md`](docs/informe-v2.md).

```bash
npm install
npm run dev               # http://localhost:4321
npm run catalogo:validar  # revisa cliente/catalogo.csv
npm run build && npm run check
npm run preview & node pruebas/aceptacion.cjs http://localhost:4321   # 65 pruebas
bash pruebas/duplicacion.sh                                         # segundo cliente en copia aislada
```
