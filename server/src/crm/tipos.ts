// Prospección y seguimiento (CRM) de cada cuenta: su catálogo, las entidades a las que ofrece programación, las
// oportunidades concretas con cada una y las secuencias de cinco envíos escritos con aprobación humana.

import type { PlantillasCarta } from './cartas.js';

export type TipoEspectaculo = 'opera' | 'sinfonico_coral' | 'sinfonica' | 'religiosa' | 'camara' | 'jazz' | 'rock' | 'navidad' | 'fusion' | 'festivales' | 'otro';
export const TIPOS_ESPECTACULO: TipoEspectaculo[] = ['opera', 'sinfonico_coral', 'sinfonica', 'religiosa', 'camara', 'jazz', 'rock', 'navidad', 'fusion', 'festivales', 'otro'];

/** Ficha del catálogo. Lo que no está confirmado se enseña como provisional y no se ofrece como cerrado. */
export interface Espectaculo {
  id: string;
  nombre: string;
  tipo: TipoEspectaculo;
  formato: string;
  requisitos: string;
  precioMin: number | null;
  precioMax: number | null;
  disponibilidad: string;
  fechasCerradas: string;
  ambito: string;
  enlace: string;
  estadoInfo: 'vigente' | 'pendiente';
  /** Última vez que se revisó la ficha (aaaa-mm-dd). */
  revisado: string | null;
  /** De dónde se importó («arsvia.org#3»), para actualizarla sin duplicar. */
  origen?: string;
  /** Sigue publicada en la web de origen. */
  enWeb?: boolean;
  /** Resumen de lo que decía la web en la última importación (para saber si ha cambiado). */
  huellaWeb?: string;
  /** Párrafo con que se presenta en las cartas (castellano y catalán). */
  textoCarta?: string;
  textoCartaCa?: string;
  /** Con qué frecuencia proponerla frente a las del mismo estilo (la decide el usuario). */
  prioridad?: 'alta' | 'normal' | 'baja';
  /** Se ofrece en las cartas (false: se queda en el catálogo pero no sale en los correos). */
  enCartas?: boolean;
  /** Su página en el dossier PDF que acompaña a la carta (castellano y catalán; sin catalán, el castellano). */
  dossier?: FichaDossier;
  dossierCa?: FichaDossier;
}

/** Lo que se cuenta de una producción en el dossier. Todo es texto libre; lo vacío no sale. */
export interface FichaDossier {
  /** Título en el dossier si no es el nombre de la ficha («LA FLAUTA MÁGICA · Mozart»). */
  titulo: string;
  /** Rótulo pequeño encima del título («Nuevo espectáculo musical», «Fusión»). */
  etiqueta: string;
  subtitulo: string;
  /** Dirección, intérpretes... */
  equipo: string;
  /** Párrafos separados por una línea en blanco; «• » al principio de línea, lista; «### », subtítulo. */
  descripcion: string;
  /** Una línea por dato («Duración: 90 minutos»). */
  fichaTecnica: string;
  disponibilidad: string;
  /** Una línea por precio («Caché por función: 30.000 €»). */
  precio: string;
  /** Filas del cuadro resumen, una por línea: Producción | Características | Disponibilidad | Precio. */
  resumen: string;
  /** Nota al pie del cuadro («¹ Oferta especial de gira...»). */
  nota: string;
}

export const DOSSIER_VACIO: FichaDossier = { titulo: '', etiqueta: '', subtitulo: '', equipo: '', descripcion: '', fichaTecnica: '', disponibilidad: '', precio: '', resumen: '', nota: '' };

/** Peso de la prioridad en el encaje (solo entre las que ya encajan por algún motivo). */
export const PESO_PRIORIDAD = { alta: 2, normal: 0, baja: -2 } as const;

export type TipoEntidad = 'ayuntamiento' | 'auditorio' | 'teatro' | 'festival' | 'otro';
export type EstadoRelacion = 'nueva' | 'en_secuencia' | 'respondio' | 'llamada' | 'reunion' | 'interesado' | 'no_interesado' | 'recontactar' | 'sin_respuesta';

export interface Entidad {
  id: string;
  /** Programador del directorio público (p-...) al que corresponde, si lo hay. */
  ref: string | null;
  nombre: string;
  tipo: TipoEntidad;
  municipio: string | null;
  provincia: string | null;
  ccaa: string | null;
  persona: string | null;
  email: string | null;
  telefono: string | null;
  idioma: 'es' | 'ca';
  estadoRelacion: EstadoRelacion;
  /** Ha pedido no recibir más comunicaciones: se respeta en el futuro. */
  noContactar: boolean;
  motivoNoContactar: string | null;
  notas: string;
}

export type TipoOportunidad = 'subvencion' | 'licitacion' | 'ciclo' | 'gestion_festival' | 'propuesta';
/** Grado de certeza: nunca se presenta un encaje potencial o revisado como financiación garantizada. */
export type Certeza = 'potencial' | 'revisada' | 'confirmada';

export interface Oportunidad {
  id: string;
  entidad: string;
  tipo: TipoOportunidad;
  /** Convocatoria (bdns-...) o contrato del que sale, si lo hay. */
  ref: string | null;
  titulo: string;
  espectaculos: string[];
  certeza: Certeza;
  /** Enlace a la resolución o confirmación oficial, para «confirmada». */
  enlaceConfirmacion: string | null;
  estado: 'abierta' | 'cerrada';
  notas: string;
  /** Campaña de la que sale (su carta y su anexo), si sale de una. */
  campana?: string | null;
  creado: string;
}

export type EstadoSecuencia = 'activa' | 'pausada' | 'respondida' | 'anulada' | 'sustituida' | 'sin_respuesta';

export interface Secuencia {
  id: string;
  oportunidad: string;
  entidad: string;
  destinatario: string;
  estado: EstadoSecuencia;
  motivoCierre: string | null;
  creado: string;
  cerrada: string | null;
}

/**
 * borrador: preparado por el sistema, pendiente de revisar. aprobado: con el visto bueno, listo para enviarlo desde el
 * correo propio. programado: saldrá solo a la hora indicada (cancelable). enviado: envío efectivo (cuenta para los
 * plazos y las alertas). cancelado / descartado: no se envía.
 */
export type EstadoMensaje = 'borrador' | 'aprobado' | 'programado' | 'enviado' | 'cancelado' | 'descartado';

export interface Mensaje {
  id: string;
  secuencia: string;
  paso: number;
  asunto: string;
  cuerpo: string;
  estado: EstadoMensaje;
  /** El borrador aparece en la bandeja a partir de este día (los seguimientos, ~10 días después del anterior). */
  disponibleDesde: string;
  programadoPara: string | null;
  enviadoEn: string | null;
}

export type TipoHistorial =
  | 'carta_enviada'
  | 'respuesta'
  | 'llamada'
  | 'reunion'
  | 'interesado'
  | 'no_interesado'
  | 'recontactar'
  | 'optout'
  | 'nota'
  | 'alerta_llamada'
  | 'secuencia';

export interface EntradaHistorial {
  id: string;
  entidad: string;
  oportunidad: string | null;
  secuencia: string | null;
  tipo: TipoHistorial;
  texto: string;
  fecha: string;
  /** Para alertas y «volver a contactar»: cuándo toca. */
  vence: string | null;
  hecho: boolean;
}

export interface AjustesCrm {
  remitente: string;
  organizacion: string;
  email: string;
  telefono: string;
  web: string;
  firma: string;
  /** Firma en catalán (correos a Cataluña y, según el ayuntamiento, a Baleares y la Comunitat Valenciana). */
  firmaCa?: string;
  /** Zona de las propuestas: '' toda España, 'resto' (sin Cataluña), 'cataluna' o una comunidad autónoma. */
  zona?: string;
  /** Cargo que figura en la firma («Coordinación de proyectos y giras»). */
  cargo?: string;
  /** Días entre envíos de la secuencia (orientativo, desde el envío efectivo del anterior). */
  diasEntreEnvios: number;
  /** Textos de las cartas por bloques (si no hay, los genéricos). */
  plantillas?: PlantillasCarta;
  /** Producciones como máximo en cada correo (1–8). */
  obrasPorCorreo?: number;
  /** Como mucho, cuántas del mismo tipo (1–4). */
  obrasPorTipo?: number;
  /** Completar con producciones de tipos afines (ópera ↔ sinfónico-coral...) cuando falte variedad. */
  afines?: boolean;
  /** Envío automático (con el correo conectado): los primeros correos aceptados y los seguimientos salen solos. */
  envioAutomatico?: boolean;
  /** Tope de correos al día (primeros y seguimientos juntos). */
  limiteDiario?: number;
  /** Día en que se activó el envío automático: el tope sube poco a poco desde aquí para no caer en spam. */
  automaticoDesde?: string | null;
  /** Anexos a medida: dossieres en PDF con producciones de líneas distintas. */
  anexos?: Anexo[];
  /** Campañas: unas producciones, a un territorio, con su propia carta. */
  campanas?: Campana[];
  /** Huella de las plantillas con que se escribieron los seguimientos pendientes (para no reescribirlos sin motivo). */
  seguimientosAl?: string;
}

/** Textos de la portada y el final de un anexo a medida, en un idioma; vacío, el de la línea principal. */
export interface TextosAnexo {
  titulo: string;
  subtitulo: string;
  condiciones: string;
  notaFinal: string;
}

/** Un dossier a medida («Propuestas Sinfónico-Corales y de Ópera»): las producciones elegidas, en su orden. */
export interface Anexo {
  id: string;
  nombre: string;
  espectaculos: string[];
  es: TextosAnexo;
  ca: TextosAnexo;
}

/** La carta propia de una campaña, en un idioma; vacío, el texto de la línea. {producciones}: sus producciones. */
export interface CartaCampana {
  asunto: string;
  intro: string;
  texto: string;
  cierre: string;
}

/**
 * Una campaña: solo estas producciones, solo a este territorio (comunidades o provincias) y con su carta. Los sitios
 * que entran en una campaña reciben solo la carta de la campaña.
 */
export interface Campana {
  id: string;
  nombre: string;
  espectaculos: string[];
  ccaa: string[];
  provincias: string[];
  /** El anexo a medida que se adjunta; sin él, un dossier con las producciones de la campaña. */
  anexo: string | null;
  es: CartaCampana;
  ca: CartaCampana;
}

/**
 * Tope de los envíos a mano («Enviar ahora», uno a uno y revisados): el máximo diario que elige el usuario, sin la
 * subida gradual (esa es para el envío automático). Cuentan junto con los automáticos del mismo día.
 */
export function cupoManual(a: AjustesCrm): number {
  return a.limiteDiario ?? 30;
}

/** El tope del envío automático: empieza en 20 y sube 10 por semana hasta el límite elegido. */
export function cupoDiario(a: AjustesCrm, hoy = new Date()): number {
  const max = a.limiteDiario ?? 30;
  if (!a.automaticoDesde) return Math.min(max, 20);
  const semanas = Math.floor((hoy.getTime() - new Date(`${a.automaticoDesde}T00:00:00Z`).getTime()) / (7 * 86_400_000));
  return Math.min(max, 20 + 10 * Math.max(0, semanas));
}

export const AJUSTES_POR_DEFECTO: AjustesCrm = { remitente: '', organizacion: '', email: '', telefono: '', web: '', firma: '', diasEntreEnvios: 10 };

/** Pasos de la secuencia con alerta de llamada después de su envío efectivo. */
export const PASOS_CON_LLAMADA: Record<number, string> = { 2: '1.ª llamada de seguimiento', 4: '2.ª llamada de seguimiento' };
export const PASOS = 5;
