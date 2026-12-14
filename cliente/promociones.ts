/**
 * PROMOCIONES Y CAMPAÑAS
 * - activa: false la oculta en toda la web (aunque esté dentro de fechas).
 * - desde / hasta (AAAA-MM-DD): fuera de fechas no se aplica ni se muestra (también se comprueba en el navegador).
 * - tipo 'precio': precio promocional por referencia (se muestra el precio anterior tachado).
 * - tipo 'volumen': descuento en % a partir de X unidades sumando las referencias indicadas.
 * - tipo 'informativa': solo se anuncia y se consulta por WhatsApp; no cambia precios.
 * En esta demo todas las promociones son FICTICIAS.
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
  minUnidades?: number;
  descuentoPct?: number;
  foto?: string;
  saco?: string;
  destacada?: boolean;
};

export const promociones: Promocion[] = [
  {
    id: 'oferta-del-mes', activa: true, destacada: true,
    titulo: 'Oferta del mes: Equino Sport', etiqueta: 'Oferta del mes', especie: 'caballos',
    desde: '2026-12-01', hasta: '2026-12-31', tipo: 'precio',
    resumen: 'EquiFeed Equino Sport 20 kg a 21,90 € en lugar de 23,90 €.',
    condiciones: 'Precio por saco, IVA incluido. Hasta fin de existencias o del 31/12/2026. No acumulable con otras promociones.',
    precios: { 'EF-SPORT-20': 21.9 }, saco: 'equifeed',
  },
  {
    id: 'gallinas-invierno', activa: true,
    titulo: 'Promoción gallinas: 3 sacos, 5 % de descuento', etiqueta: '−5 % desde 3 sacos', especie: 'avicultura',
    desde: '2026-12-01', hasta: '2027-01-31', tipo: 'volumen',
    resumen: 'Llévate 3 o más sacos de pienso para ponedoras AviFeed (estándar o Premium) y te aplicamos un 5 % de descuento.',
    condiciones: 'Se suman las unidades de AviFeed Gallinas ponedoras 25 kg y AviFeed Ponedoras Premium 20 kg. Descuento sobre el importe estimado, confirmado por la tienda.',
    skus: ['AF-GALPON-25', 'AF-PONPRE-20'], minUnidades: 3, descuentoPct: 5, saco: 'avifeed',
  },
  {
    id: 'ganaderia-volumen', activa: true,
    titulo: 'Descuento por volumen en RumiFeed', etiqueta: '−4 % desde 10 sacos', especie: 'ganaderia',
    desde: '2026-12-01', hasta: '2027-02-28', tipo: 'volumen',
    resumen: 'A partir de 10 sacos de cualquier referencia RumiFeed, 4 % de descuento.',
    condiciones: 'Se suman todas las referencias RumiFeed del pedido. Para cantidades mayores, consúltanos.',
    skus: ['RF-VACMAN-25', 'RF-TERCRE-25', 'RF-OVICAP-25', 'RF-PORCEB-25'], minUnidades: 10, descuentoPct: 4, saco: 'rumifeed',
  },
  {
    id: 'campana-equina', activa: true,
    titulo: 'Campaña de invierno para caballos senior', etiqueta: 'Campaña de invierno', especie: 'caballos',
    desde: '2026-12-01', hasta: '2027-01-31', tipo: 'precio',
    resumen: 'EquiFeed Equino Senior 20 kg a 22,90 € en lugar de 24,50 €.',
    condiciones: 'Precio por saco, IVA incluido. Válido del 01/12/2026 al 31/01/2027.',
    precios: { 'EF-SENIOR-20': 22.9 }, saco: 'equifeed',
  },
  {
    id: 'cachorros', activa: true,
    titulo: 'Promoción cachorros', etiqueta: 'Promoción cachorros', especie: 'perros',
    desde: '2026-12-01', hasta: '2027-01-15', tipo: 'precio',
    resumen: 'CanFeed Puppy 12 kg a 29,90 € en lugar de 32,90 €.',
    condiciones: 'Precio por saco, IVA incluido. Válido del 01/12/2026 al 15/01/2027.',
    precios: { 'CF-PUPPY-12': 29.9 }, saco: 'canfeed',
  },
];
