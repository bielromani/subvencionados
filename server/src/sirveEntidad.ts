// Si una convocatoria para grupos la puede pedir la entidad (ArsVia), con el mismo análisis que «Ayudas para pedir»,
// para que la página de Ayudas no enseñe concursos de piano, ayudas solo para empresas o de otra comunidad que
// exigen tener la sede allí. Se calcula una vez por convocatoria (y se vuelve a calcular si se actualiza).
import { analizarAyuda, ARSVIA } from './crm/ayudasEntidad.js';
import type { Espectaculo } from './crm/tipos.js';
import { fichaBasica } from './ficha/basica.js';
import type { Convocatoria } from './tipos.js';

/** Un catálogo con los tres estilos (ópera, clásica y jazz): el veredicto no depende de las producciones concretas. */
const ESTILOS: Espectaculo[] = (['opera', 'camara', 'jazz'] as const).map((tipo) => ({ id: tipo, nombre: tipo, tipo }) as Espectaculo);
const SIN_DATOS = { cuanto: { importeMaximo: null, porcentajeMaximo: null, presupuesto: null, concedido: null }, plazo: { estado: 'desconocido', texto: '', dias: null, urgente: false } } as never;

const memoria = new Map<string, { actualizada: string; descarte: string | null }>();

/** Por qué no la puede pedir la entidad, o null si sí (o si es para quien programa: eso se ofrece, no se pide). */
export function descarteEntidad(c: Convocatoria): string | null {
  if (c.clasificacion.destino !== 'grupos') return null;
  const ya = memoria.get(c.id);
  if (ya && ya.actualizada === c.actualizada) return ya.descarte;
  const apartados = fichaBasica(c.anuncios, []).extracto?.apartados ?? [];
  const texto = (tipo: string) => apartados.filter((a) => a.tipo === tipo).map((a) => a.texto).join('\n');
  const r = analizarAyuda(c, SIN_DATOS, { beneficiarios: texto('beneficiarios'), objeto: texto('objeto') }, ESTILOS, ARSVIA);
  memoria.set(c.id, { actualizada: c.actualizada, descarte: r.descarte });
  return r.descarte;
}
