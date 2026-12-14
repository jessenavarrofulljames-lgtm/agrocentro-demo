/**
 * CONSEJOS Y ACTUALIDAD
 * Artículos divulgativos. No incluir dosis, porcentajes ni recomendaciones nutricionales concretas
 * sin validación técnica del fabricante o de un veterinario.
 * Cada bloque: { h: 'subtítulo' } o { p: 'párrafo' } o { lista: ['...'] }.
 */
export type Bloque = { h?: string; p?: string; lista?: string[] };
export type Articulo = {
  slug: string; titulo: string; resumen: string; especie: string; foto: string; fecha: string; lectura: string; cuerpo: Bloque[];
};

export const consejos: Articulo[] = [
  {
    slug: 'como-elegir-alimento-gallinas',
    titulo: 'Cómo elegir el alimento adecuado para tus gallinas',
    resumen: 'Pollitos, gallinas en puesta o pollos de corral: cada etapa tiene sus necesidades. Te contamos qué preguntas hacerte antes de comprar.',
    especie: 'avicultura', foto: 'cat-avicultura', fecha: '2026-12-01', lectura: '3 min',
    cuerpo: [
      { p: 'Tener gallinas en casa es cada vez más habitual, y una de las dudas más frecuentes en la tienda es qué pienso comprar. No hay una respuesta única: depende de la edad de las aves y de para qué las tengas.' },
      { h: 'Primero, la etapa' },
      { p: 'No se alimenta igual a un pollito de pocos días que a una gallina en plena puesta. Los fabricantes formulan sus piensos por etapas, y el nombre del producto suele indicarlo: iniciación, crecimiento o puesta.' },
      { lista: ['Pollitos: piensos de iniciación, en formatos pequeños.', 'Pollos y pollitas en desarrollo: piensos de crecimiento.', 'Gallinas que ya ponen: piensos de puesta.'] },
      { h: 'Después, el formato' },
      { p: 'Si tienes pocas gallinas, un saco grande puede tardar mucho en gastarse. Pregunta por formatos más pequeños y guarda el pienso en un lugar seco, cerrado y protegido de roedores.' },
      { h: 'Lee la etiqueta y pregunta' },
      { p: 'La etiqueta del saco recoge la composición, los componentes analíticos y el modo de empleo que indica el fabricante. Si tienes dudas sobre cantidades o sobre cómo hacer un cambio de pienso, pregúntanos: te orientamos con la información del fabricante.' },
    ],
  },
  {
    slug: 'alimentacion-caballo-que-tener-en-cuenta',
    titulo: 'Qué tener en cuenta en la alimentación de tu caballo',
    resumen: 'Actividad, edad y forraje disponible son las tres claves para elegir un pienso para caballos. Repasamos cada una de forma sencilla.',
    especie: 'caballos', foto: 'cat-caballos', fecha: '2026-11-24', lectura: '4 min',
    cuerpo: [
      { p: 'Cada caballo es distinto. Antes de elegir un pienso conviene pensar en cómo vive, cuánto trabaja y qué come ya a diario.' },
      { h: 'La base es el forraje' },
      { p: 'En la mayoría de los caballos, el heno o el pasto son la parte principal de la dieta. El pienso complementa esa base, no la sustituye. Por eso es importante saber qué forraje tiene tu caballo y en qué cantidad.' },
      { h: 'Actividad y edad' },
      { lista: ['Paseo o actividad ligera: suelen bastar piensos de mantenimiento.', 'Deporte o trabajo: hay piensos pensados para caballos más activos.', 'Edad avanzada: existen referencias específicas para caballos senior.'] },
      { h: 'Cambios, siempre poco a poco' },
      { p: 'Cualquier cambio de alimentación debe hacerse de forma progresiva. Ante cualquier duda sobre la salud o el estado de tu caballo, consulta con tu veterinario. En la tienda te ayudamos a encontrar la referencia que mejor encaja con lo que te indique.' },
    ],
  },
  {
    slug: 'como-elegir-pienso-perro',
    titulo: 'Cómo elegir un pienso para tu perro',
    resumen: 'Cachorro o adulto, de casa o de caza: elegir bien el pienso empieza por conocer a tu perro. Algunas pautas para acertar.',
    especie: 'mascotas', foto: 'cat-mascotas', fecha: '2026-11-17', lectura: '3 min',
    cuerpo: [
      { p: 'En la tienda vemos a diario la misma duda: ¿qué pienso le compro? La respuesta depende sobre todo de la edad y la actividad de tu perro.' },
      { h: 'Edad' },
      { p: 'Los cachorros tienen necesidades distintas a las de un perro adulto, y hay piensos específicos para cada etapa. El cambio de cachorro a adulto conviene hacerlo de forma gradual.' },
      { h: 'Actividad' },
      { p: 'Un perro que pasa el día en casa no gasta la misma energía que un perro de caza o de trabajo. Por eso existen piensos pensados para perros más activos.' },
      { h: 'Gustos y tolerancia' },
      { p: 'Algunos perros prefieren unas recetas a otras. Si notas cualquier cambio después de cambiar de pienso, consulta con tu veterinario.' },
      { p: 'Si no tienes claro cuál elegir, escríbenos por WhatsApp o pásate por la tienda: te ayudamos a comparar las opciones.' },
    ],
  },
];
