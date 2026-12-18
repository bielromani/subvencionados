// Aviso por correo de las subvenciones que interesan: el día que conviene empezar a preparar una solicitud (un mes
// antes de que abra), el día que abre (o el mes en que se espera) y 7 días y 1 día antes de que cierre.
import type { FechaSolicitud } from './ayudasEntidad.js';

const fechaLarga = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const mes = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('es-ES', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const escapar = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** La frase de cada aviso. */
export function textoAviso(f: FechaSolicitud, hoy = new Date()): string {
  const dias = Math.round((Date.parse(`${f.fecha}T00:00:00Z`) - Date.parse(`${hoy.toISOString().slice(0, 10)}T00:00:00Z`)) / 86_400_000);
  switch (f.tipo) {
    case 'preparar':
      return 'Es buen momento para empezar a preparar la solicitud: el plazo se abre en un mes' + (f.estimada ? ' (estimación por los años anteriores)' : '');
    case 'abre':
      return `Hoy se abre el plazo (${fechaLarga(f.fecha)})`;
    case 'prevista':
      return `Este mes (${mes(f.fecha)}) se espera la nueva convocatoria, por lo que se publicó otros años: estad atentos`;
    case 'cierra':
      return dias <= 1 ? `El plazo se cierra mañana (${fechaLarga(f.fecha)})` : `El plazo se cierra en ${dias} días (${fechaLarga(f.fecha)})${f.estimada ? ', fecha calculada' : ''}`;
  }
}

/** El correo del día, o null si hoy no hay nada que avisar. */
export function emailSolicitudes(avisos: FechaSolicitud[], base: string, hoy = new Date()): { asunto: string; texto: string; html: string } | null {
  if (!avisos.length) return null;
  const url = (id: string) => `${base}/#/convocatoria/${encodeURIComponent(id)}`;
  const asunto = avisos.length === 1 ? `Subvención: ${avisos[0]!.ayuda.titulo.slice(0, 80)}` : `${avisos.length} subvenciones que os interesan tienen novedades`;
  const texto = [
    'Avisos de las subvenciones que la app ha marcado como interesantes para vosotros:',
    ...avisos.map((f) => `- ${f.ayuda.titulo}\n  ${textoAviso(f, hoy)}\n  ${url(f.ayuda.id)}`),
    `Todas, con su calendario: ${base}/#/pedir-ayudas`,
  ].join('\n\n');
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.5;color:#222">
<p>Avisos de las subvenciones que la app ha marcado como interesantes para vosotros:</p>
<ul>${avisos.map((f) => `<li style="margin-bottom:10px"><a href="${url(f.ayuda.id)}">${escapar(f.ayuda.titulo)}</a><br>${escapar(textoAviso(f, hoy))}</li>`).join('')}</ul>
<p><a href="${base}/#/pedir-ayudas">Ver todas, con su calendario</a></p></div>`;
  return { asunto, texto, html };
}
