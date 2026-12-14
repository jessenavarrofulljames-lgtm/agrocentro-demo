/** Cliente de prueba sin reseñas copiadas todavía: solo se muestran los botones a su ficha de Google. Ver la plantilla en cliente/resenas.ts. */
export type Resena = { nombre: string; estrellas: 1 | 2 | 3 | 4 | 5; texto: string; fecha?: string };
export const resenas: { origen: 'muestra' | 'google'; lista: Resena[] } = { origen: 'google', lista: [] };
