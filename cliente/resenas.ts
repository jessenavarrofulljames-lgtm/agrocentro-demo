/**
 * OPINIONES DE CLIENTES (bloque «resenas» del inicio; se quita de `inicio` en tienda.config.ts para ocultarlo).
 *
 * origen:
 * - 'muestra': reseñas de EJEMPLO para la demo comercial. Cada tarjeta lleva la etiqueta «Reseña de muestra» y el bloque
 *   avisa de que no son de clientes reales. No se dice que vengan de Google ni se muestra su logo ni una nota media.
 *   `npm run check` da error si se intenta publicar en producción con reseñas de muestra.
 * - 'google': reseñas REALES copiadas de la ficha de Google Business Profile del cliente, con su permiso y tal como
 *   aparecen (nombre que muestra Google, estrellas, texto y fecha). Se enlazan a la ficha (`google.fichaUrl`).
 *   Revisarlas cada trimestre. Un widget automático (Google Places API o un servicio de terceros) es posible, pero
 *   tiene coste o requiere clave: solo con aprobación.
 *
 * lista: nombre (de pila e inicial), estrellas (1-5), texto, fecha opcional (AAAA-MM).
 * Lista vacía = solo se muestran los botones «Ver reseñas en Google» y «Escribir una reseña».
 */
export type Resena = { nombre: string; estrellas: 1 | 2 | 3 | 4 | 5; texto: string; fecha?: string };

export const resenas: { origen: 'muestra' | 'google'; lista: Resena[] } = {
  origen: 'muestra',
  lista: [
    {
      nombre: 'Antonio M.',
      estrellas: 5,
      texto: 'Trato de toda la vida. Les mando el pedido por WhatsApp el día antes y a primera hora lo tengo preparado para cargar. Así da gusto.',
    },
    {
      nombre: 'Lucía G.',
      estrellas: 5,
      texto: 'Empecé con unas pocas gallinas en casa y no tenía ni idea. Me explicaron con paciencia qué pienso usar y cuánto comprar para no tenerlo parado.',
    },
    {
      nombre: 'Javier R.',
      estrellas: 4,
      texto: 'Buena atención y precios claros. Un día no tenían el formato que buscaba, pero me lo encargaron y en un par de días estaba en tienda.',
    },
    {
      nombre: 'Carmen P.',
      estrellas: 5,
      texto: 'Compro aquí el pienso del perro y el de los caballos. Siempre te atienden con una sonrisa y te ayudan a cargar los sacos.',
    },
    {
      nombre: 'Manuel S.',
      estrellas: 5,
      texto: 'Tengo una explotación pequeña de ovino y me traen el pedido a la finca. Te avisan antes de salir y son muy formales con las horas.',
    },
    {
      nombre: 'Rosa T.',
      estrellas: 4,
      texto: 'Tienda de pueblo de las de antes pero con la web para mirar los precios desde casa. Muy cómodo preparar la lista antes de ir.',
    },
  ],
};
