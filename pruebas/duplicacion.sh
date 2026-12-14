#!/usr/bin/env bash
# Prueba de duplicación: crea una copia independiente de la plantilla en /tmp, sustituye SOLO cliente/ y el logotipo
# por los de un segundo establecimiento de prueba (pruebas/duplicacion/), construye, valida y prueba la copia.
# La demo original no se toca. Uso: bash pruebas/duplicacion.sh
set -euo pipefail
ORIG="$(cd "$(dirname "$0")/.." && pwd)"
CLON="${TMPDIR:-/tmp}/plantilla-duplicada"
rm -rf "$CLON" && mkdir -p "$CLON"
(cd "$ORIG" && tar cf - --exclude=./node_modules --exclude=./dist --exclude=./.astro --exclude=./.git --exclude=./recursos --exclude=./pruebas/salida .) | tar xf - -C "$CLON"
ln -s "$ORIG/node_modules" "$CLON/node_modules"
rm -rf "$CLON/cliente" && cp -r "$ORIG/pruebas/duplicacion/cliente" "$CLON/cliente"
cp "$ORIG/pruebas/duplicacion/public/img/logo-prueba.svg" "$CLON/public/img/"
cd "$CLON"
echo "== Arquitectura: src/ idéntico al de la plantilla =="; diff -r "$ORIG/src" "$CLON/src" && echo "src/ sin cambios"
npm run -s catalogo:validar | tail -1
npx astro build --silent > /dev/null 2>&1 || npx astro build
node scripts/check.mjs
npx astro preview --port 4322 > /tmp/preview-dup.log 2>&1 &
sleep 3
parar() { pkill -f "astro preview --port 4322" || true; }
node "$ORIG/pruebas/duplicacion.cjs" http://localhost:4322 || { parar; exit 1; }
parar
echo "== La demo original sigue intacta =="; git -C "$ORIG" status --short cliente/ | grep . && echo "AVISO: cliente/ de la demo modificado" || echo "cliente/ de la demo sin cambios"
