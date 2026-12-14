/**
 * PROMOCIONES Y CAMPAÑAS
 * Cada promoción se configura aquí; no hace falta tocar el código.
 * - activa: false la oculta en toda la web aunque esté dentro de fechas.
 * - desde / hasta (AAAA-MM-DD): fuera de fechas no se muestra ni se aplica. El navegador lo vuelve a comprobar
 *   cada día, así que una promoción caduca sola aunque no se vuelva a publicar la web.
 * - tipo 'precio': precio promocional por referencia (`precios`), con el precio habitual tachado.
 * - tipo 'volumen': descuento `descuentoPct` a partir de `minUnidades`, sumando las referencias incluidas.
 *   Incluidas = `skus` y/o todas las de las marcas de `gamas`, menos las de `excluidos`.
 * - tipo 'informativa': solo se anuncia y se consulta por WhatsApp; no cambia precios.
 * - acumulable: false = las referencias que ya tienen precio promocional no cuentan para el descuento por volumen.
 * - textoDescuento: cómo aparece el descuento en el carrito y en el mensaje de WhatsApp.
 * - grupo: cómo se nombran los productos en el aviso «Añade 1 saco más de … y consigue…».
 * - saco: imagen de producto que acompaña la campaña (clave de public/img/productos/). foto: fotografía opcional.
 * En esta demo todas las promociones son de DEMOSTRACIÓN.
 */
export type Promocion = {
  id: string;
  activa: boolean;
  titulo: string;
  etiqueta: string;
  especie: string;
  desde: string;
  hasta: string;
  tipo: 'precio' | 'volumen' | 'informativa';
  resumen: string;
  condiciones: string;
  precios?: Record<string, number>;
  skus?: string[];
  gamas?: string[];
  excluidos?: string[];
  minUnidades?: number;
  descuentoPct?: number;
  acumulable?: boolean;
  textoDescuento?: string;
  grupo?: string;
  foto?: string;
  saco?: string;
  destacada?: boolean;
  premium?: boolean;
};

export const promociones: Promocion[] = [
  {
    id: 'avifeed-volumen', activa: true, destacada: true,
    titulo: '3 sacos AviFeed, 5 % menos', etiqueta: '−5 % desde 3 sacos', especie: 'avicultura',
    desde: '2026-12-01', hasta: '2027-02-28', tipo: 'volumen',
    resumen: 'Promoción de prueba.', condiciones: 'Prueba.',
    gamas: ['AviFeed'], minUnidades: 3, descuentoPct: 5, acumulable: true, textoDescuento: 'Descuento AviFeed', grupo: 'AviFeed', saco: 'avifeed-puesta-25kg',
  },
];
