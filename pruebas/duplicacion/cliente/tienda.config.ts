/**
 * CONFIGURACIÓN DEL ESTABLECIMIENTO
 * ---------------------------------
 * Único archivo que hay que tocar para adaptar la plantilla a un nuevo cliente
 * (junto con cliente/catalogo.csv, cliente/promociones.ts, cliente/consejos.ts y las imágenes).
 * El diseño y los componentes de src/ NO se modifican para cada cliente.
 *
 * Todo lo que aparece aquí en esta demo es FICTICIO.
 */

export const tienda = {
  /** 'demo' muestra la banda de demostración, bloquea la indexación y no envía mensajes a WhatsApp.
   *  'pruebas' bloquea la indexación pero ya usa el WhatsApp real del cliente.
   *  'produccion' solo con aprobación expresa de AgroGrow y del cliente. */
  entorno: 'pruebas' as 'demo' | 'pruebas' | 'produccion',

  nombre: 'Piensos La Vega',
  eslogan: 'Tu tienda de animales de siempre',
  /** Ruta del logotipo dentro de public/. Vacío = logotipo de texto generado por la plantilla. */
  logo: '/img/logo-prueba.svg',
  /** URL pública definitiva (sin barra final). En la demo, la URL de Cloudflare. */
  dominio: 'https://la-vega-pruebas.example.com',

  colores: {
    primario: '#1F5FA8',
    primarioOscuro: '#174A84',
    fondo: '#FFFFFF',
    fondoSuave: '#F5F5F5',
    textoSecundario: '#333333',
    texto: '#202020',
  },

  contacto: {
    telefono: '600 000 001',
    telefonoEnlace: '+34600000001',   // ficticio
    /** Número de WhatsApp Business en formato internacional sin + ni espacios. Vacío en la demo. */
    whatsapp: '34600000001',
    whatsappVisible: '600 000 000',   // ficticio
    email: 'hola@agrocentro-demo.es', // ficticio (dominio no registrado)
    direccion: 'Avenida de Prueba, 22',
    codigoPostal: '00000',
    localidad: 'Pueblo de Prueba',
    provincia: 'Provincia de ejemplo',
    pais: 'ES',
    /** Coordenadas del establecimiento (para «Cómo llegar» y datos estructurados). Vacías en la demo. */
    latitud: null as number | null,
    longitud: null as number | null,
  },

  /** Horario. Un bloque por fila. */
  horario: [
    { dias: 'Lunes a viernes', horas: '9:00 a 14:00 y 17:00 a 20:00', schema: ['Mo', 'Tu', 'We', 'Th', 'Fr'], abre: '08:30', cierra: '19:30' },
    { dias: 'Sábados', horas: '9:00 a 13:30', schema: ['Sa'], abre: '09:00', cierra: '13:30' },
    { dias: 'Domingos y festivos', horas: 'Cerrado', schema: [], abre: '', cierra: '' },
  ],

  redes: {
    facebook: '',
    instagram: '',
  },

  google: {
    /** Ficha de Google Business Profile del establecimiento. */
    fichaUrl: '',
    /** Enlace directo para escribir una reseña (se obtiene desde la ficha). */
    escribirResenaUrl: '',
  },

  /** Categorías, en orden. La clave debe coincidir con la columna «especie» del catálogo y da nombre a la URL (/rumiantes/).
   *  activa: false oculta la categoría, su página y sus productos sin borrar nada.
   *  icono: nombre de un icono de Phosphor (https://phosphoricons.com). foto: clave de public/img/fotos/<foto>-{480,800}.webp.
   *  Ejemplos preparados para otros establecimientos (copiar y activar): gatos (cat), conejos (rabbit), pequenos-mamiferos (paw-print),
   *  pajaros (bird), accesorios (bone), jardineria (plant), agricola (tractor), complementos (pill), material-ganadero (toolbox). */
  categorias: [
    { clave: 'rumiantes', activa: false, nombre: 'Rumiantes', icono: 'cow', foto: 'cat-rumiantes', descripcion: 'Piensos para vacuno, ovino y caprino, y leche en polvo.', intro: 'Alimentación para tu explotación de vacuno, ovino o caprino, y lactorreemplazantes. Te ayudamos a elegir la referencia y la cantidad adecuadas.' },
    { clave: 'avicultura', activa: true, nombre: 'Avicultura', icono: 'bird', foto: 'cat-avicultura', descripcion: 'Piensos para gallinas, pollos y aves en crecimiento.', intro: 'Todo para tus gallinas ponedoras, pollos y aves en crecimiento, y mezcla de cereales para el corral.' },
    { clave: 'caballos', activa: false, nombre: 'Caballos', icono: 'horse', foto: 'cat-caballos', descripcion: 'Piensos para cada tipo de actividad y edad.', intro: 'Alimentación para caballos de ocio, deporte y edad avanzada. Te orientamos según la actividad de tu caballo.' },
    { clave: 'gatos', activa: true, nombre: 'Gatos', icono: 'cat', foto: 'cat-mascotas', descripcion: 'Alimento para gatos.', intro: 'Alimento seco para gatos adultos.' },
    { clave: 'mascotas', activa: true, nombre: 'Mascotas', icono: 'dog', foto: 'cat-mascotas', descripcion: 'Alimento completo para perros de todas las edades.', intro: 'Alimento seco para perros: cachorros, adultos, sénior y la gama premium Grain Free.' },
  ] as { clave: string; activa?: boolean; nombre: string; icono: string; foto: string; descripcion: string; intro: string }[],

  /** Productos destacados del inicio (SKU del catálogo, en orden). Recomendado: 6. */
  destacados: ['AF-PUESTA-25', 'CF-ADPOL-15', 'CF-SENIOR-12', 'GT-ADULT-7'],

  /** Fotografías del establecimiento (clave de public/img/fotos/<clave>-<ancho>.webp). Vacío = no se muestra. */
  fotos: {
    fachada: 'fachada',
    cercania: 'atencion',
    preparacion: 'cercania-mostrador',
    almacen: 'almacen',
    reparto: 'reparto',
  },

  /** Servicios. «activo: false» los oculta en toda la web. */
  servicios: [
    { clave: 'asesoramiento', activo: true, icono: 'chat-circle-text', foto: 'atencion', titulo: 'Asesoramiento en alimentación animal', texto: 'Te orientamos para elegir el alimento adecuado según la especie, la edad y la actividad de tus animales.', cta: 'Pedir asesoramiento' },
    { clave: 'venta', activo: true, icono: 'grains', foto: 'almacen', titulo: 'Venta de piensos y complementos', texto: 'Piensos para rumiantes, avicultura, caballos y mascotas, con existencias en tienda de las referencias habituales.', cta: 'Ver catálogo', enlace: '/productos/' },
    { clave: 'recogida', activo: true, icono: 'storefront', foto: 'fachada', titulo: 'Recogida en tienda', texto: 'Haz tu pedido por WhatsApp y recógelo en el mostrador cuando te confirmemos que está preparado.', cta: 'Hacer un pedido', enlace: '/pedido/' },
    { clave: 'reparto', activo: true, icono: 'truck', foto: 'reparto', titulo: 'Consulta de reparto a domicilio', texto: 'Consúltanos si llegamos a tu localidad y en qué condiciones. Te lo confirmamos antes de preparar el pedido.', cta: 'Consultar reparto' },
    { clave: 'encargos', activo: true, icono: 'package', foto: 'cercania-mostrador', titulo: 'Encargos especiales', texto: '¿Buscas un producto o un formato que no ves en el catálogo? Dinos cuál y te decimos si podemos traerlo.', cta: 'Hacer un encargo' },
    { clave: 'pequenos', activo: true, icono: 'farm', foto: 'rebano', titulo: 'Atención a pequeños productores', texto: 'Gallinas en casa, un par de caballos o un pequeño rebaño: te atendemos igual de bien.', cta: 'Hablar con la tienda' },
    { clave: 'profesionales', activo: true, icono: 'handshake', foto: 'ganadero', titulo: 'Atención a profesionales', texto: 'Para explotaciones y centros hípicos: pedidos recurrentes y consulta de cantidades.', cta: 'Contactar' },
    { clave: 'whatsapp', activo: true, icono: 'whatsapp-logo', foto: 'pedido-movil', titulo: 'Pedidos por WhatsApp', texto: 'Prepara tu pedido en la web y envíanoslo por WhatsApp. Sin registrarte y sin pagar por adelantado.', cta: 'Cómo funciona', enlace: '/pedido/' },
  ],

  /** Opciones de entrega que aparecen en el pedido. */
  entrega: {
    recogida: true,
    reparto: true,
    textoRecogida: 'Te avisamos por WhatsApp cuando el pedido esté preparado. Pagas al recogerlo en la tienda.',
    textoReparto: 'Consulta si repartimos en tu zona. Te confirmamos condiciones y coste antes de preparar el pedido.',
  },

  /** Precios: se muestran con impuestos incluidos. El establecimiento confirma siempre el precio final. */
  precios: {
    moneda: 'EUR',
    impuestosIncluidos: true,
    nota: 'Precios orientativos con IVA incluido. El establecimiento confirma disponibilidad y precio final antes de preparar el pedido.',
  },

  /** Mensajes predefinidos de WhatsApp según el origen. {producto}, {formato}, {campana}, {especie}. */
  mensajes: {
    producto: 'Hola, estoy interesado en el producto {producto}, formato {formato}. ¿Podéis confirmarme disponibilidad y precio?',
    promocion: 'Hola, he visto vuestra promoción de {campana} y me gustaría recibir más información.',
    asesoramiento: 'Hola, necesito asesoramiento sobre alimentación para {especie}. ¿Podéis ayudarme?',
    /** Asesoramiento desde una ficha de producto: identifica el producto que se está consultando. */
    asesoramientoProducto: 'Hola, estoy viendo el producto {producto}, formato {formato}, y necesito asesoramiento para elegir el alimento adecuado. ¿Podéis ayudarme?',
    general: 'Hola, os escribo desde vuestra web. ',
  },

  /** Datos legales del titular. En la demo son ficticios. Validar con el cliente antes de publicar. */
  legal: {
    titular: 'Agrocentro Ejemplo, S.L. (ficticio)',
    nif: 'B00000000 (ficticio)',
    domicilio: 'Calle del Ejemplo, 1, 00000 Villaejemplo',
    registro: 'Datos registrales pendientes',
    email: 'hola@agrocentro-demo.es',
    actualizado: '14/12/2026',
  },

  seo: {
    tituloInicio: 'Agrocentro · Piensos y alimentación animal en Villaejemplo',
    descripcionInicio: 'Piensos y alimentación para rumiantes, avicultura, caballos y mascotas. Prepara tu pedido en la web y envíalo por WhatsApp. Recogida en tienda.',
    imagenCompartir: '/img/fotos/fachada-1600.webp',
  },

  analitica: {
    /** ID de medición de Google Analytics 4 (G-XXXX). Vacío = sin analítica ni banner de cookies. */
    ga4: '',
    /** Token de Cloudflare Web Analytics (sin cookies). */
    cloudflare: '',
    /** Código de verificación de Google Search Console (meta). */
    searchConsole: '',
  },

  /** Bloques de la página de inicio. Quitar de la lista para ocultarlos. */
  inicio: ['hero', 'categorias', 'destacados', 'promociones', 'servicios', 'cercania', 'consejos', 'resenas', 'ubicacion'],

  /** Carrusel del inicio: una diapositiva = banner estático; varias = carrusel. */
  banners: [
    {
      titulo: 'Nutrición animal para un campo más fuerte',
      texto: 'Piensos, complementos y soluciones para rumiantes, avicultura, caballos y mascotas. Todo lo que necesitas para tus animales, con el asesoramiento de tu tienda de confianza.',
      foto: 'hero-campo',
      /** Imágenes de producto (claves de public/img/productos/) que acompañan al texto. */
      sacos: ['avifeed-puesta-25kg', 'canfeed-adult-pollo-15kg'],
      botones: [
        { texto: 'Ver catálogo', enlace: '/productos/' },
        { texto: 'Hablar con un especialista', whatsapp: 'asesoramiento' },
      ],
    },
  ],

  /** Pie de página: crédito y llamada a la acción de AgroGrow. Vacíos para ocultarlos (webs de clientes). */
  creditos: {
    texto: '',
    enlace: '',
    ctaTitulo: '¿Quieres una web como esta para tu negocio?',
    ctaTexto: 'Descubre cómo AgroGrow puede ayudarte a digitalizar tu establecimiento.',
    ctaBoton: 'Quiero una web como esta',
    ctaEnlace: '',
  },
};

export type Tienda = typeof tienda;
