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
    titulo: '5 % de descuento desde 3 sacos AviFeed', etiqueta: '−5 % desde 3 sacos', especie: 'avicultura',
    desde: '2026-12-01', hasta: '2027-02-28', tipo: 'volumen',
    resumen: 'Llévate 3 o más sacos AviFeed, combinando las referencias que quieras, y te aplicamos un 5 % de descuento.',
    condiciones: 'Se suman todas las referencias AviFeed del pedido. Descuento sobre el importe estimado, que la tienda confirma al preparar el pedido. Compatible con el resto de campañas.',
    gamas: ['AviFeed'], minUnidades: 3, descuentoPct: 5, acumulable: true,
    textoDescuento: 'Descuento adicional AviFeed', grupo: 'AviFeed', saco: 'avifeed-puesta-25kg',
  },
  {
    id: 'equifeed-sport', activa: true,
    titulo: 'EquiFeed Sport a precio especial', etiqueta: 'Oferta del mes', especie: 'caballos',
    desde: '2026-12-01', hasta: '2027-01-31', tipo: 'precio',
    resumen: 'EquiFeed Sport 20 kg a 21,90 € en lugar de 23,90 €.',
    condiciones: 'Precio por saco, IVA incluido. Hasta fin de existencias o hasta el 31/01/2027.',
    precios: { 'EF-SPORT-20': 21.9 }, saco: 'equifeed-sport-20kg',
  },
  {
    id: 'rumifeed-volumen', activa: true,
    titulo: '4 % de descuento desde 10 sacos RumiFeed', etiqueta: '−4 % desde 10 sacos', especie: 'rumiantes',
    desde: '2026-12-01', hasta: '2027-02-28', tipo: 'volumen',
    resumen: 'A partir de 10 sacos de RumiFeed Vacuno, Ovino o Caprino, combinados como quieras, 4 % de descuento.',
    condiciones: 'Se suman RumiFeed Vacuno, Ovino y Caprino. RumiFeed Milk queda excluido de esta promoción. Para cantidades mayores, consúltanos.',
    gamas: ['RumiFeed'], excluidos: ['RF-MILK-25'], minUnidades: 10, descuentoPct: 4, acumulable: true,
    textoDescuento: 'Descuento por volumen RumiFeed', grupo: 'RumiFeed Vacuno, Ovino o Caprino', saco: 'rumifeed-vacuno-25kg',
  },
  {
    id: 'canfeed-grain-free', activa: true, premium: true,
    titulo: 'Campaña especial CanFeed Grain Free', etiqueta: 'Campaña Grain Free', especie: 'mascotas',
    desde: '2026-12-01', hasta: '2027-01-31', tipo: 'precio',
    resumen: 'La referencia premium de CanFeed, Grain Free 12 kg, a 44,90 € en lugar de 49,90 €.',
    condiciones: 'Precio por saco, IVA incluido. Válida del 01/12/2026 al 31/01/2027 o hasta fin de existencias.',
    precios: { 'CF-GRAINF-12': 44.9 }, saco: 'canfeed-grain-free-12kg',
  },
];
