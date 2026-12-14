import { euros, kgTxt, type calcularPedido } from './precios';
type Resumen = ReturnType<typeof calcularPedido>;
export type DatosPedido = { modalidad: 'recogida' | 'reparto'; nombre: string; observaciones: string; localidad: string };

/** Mensaje de pedido para WhatsApp. Es una SOLICITUD: el establecimiento confirma disponibilidad, precio y entrega. */
export function mensajePedido(r: Resumen, d: DatosPedido) {
  const l: string[] = ['Hola, me gustaría realizar el siguiente pedido:', ''];
  for (const x of r.detalle) l.push(`• ${x.cantidad} x ${x.producto.gama} ${x.producto.nombre}, ${kgTxt(x.producto.kg)} — ${euros(x.importe)}.`);
  if (r.descuentos.length) {
    l.push('');
    for (const de of r.descuentos) l.push(`Descuento «${de.promo.titulo}»: −${euros(de.importe)}.`);
  }
  l.push('', `Total estimado: ${euros(r.total)}.`);
  l.push(`Modalidad: ${d.modalidad === 'reparto' ? 'consulta de reparto a domicilio' : 'recogida en tienda'}.`);
  if (d.modalidad === 'reparto') l.push(`Localidad o código postal: ${d.localidad.trim() || '[pendiente]'}.`);
  l.push(`Nombre: ${d.nombre.trim() || '[Nombre del cliente]'}.`);
  l.push(`Observaciones: ${d.observaciones.trim() || 'ninguna'}.`);
  l.push('', `¿Podéis confirmarme disponibilidad, precio definitivo y condiciones de ${d.modalidad === 'reparto' ? 'reparto' : 'recogida'}?`, 'Muchas gracias.');
  return l.join('\n');
}
