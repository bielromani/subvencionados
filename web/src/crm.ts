// Cliente de la API del CRM (prospección y seguimiento de cada cuenta).
import type { Contrato, Convocatoria } from './tipos';

export type TipoEspectaculo = 'opera' | 'sinfonico_coral' | 'sinfonica' | 'religiosa' | 'camara' | 'jazz' | 'rock' | 'navidad' | 'fusion' | 'festivales' | 'otro';
export const NOMBRE_TIPO: Record<TipoEspectaculo, string> = {
  opera: 'Ópera',
  sinfonico_coral: 'Sinfónico-coral',
  sinfonica: 'Sinfónica',
  religiosa: 'Música religiosa',
  camara: 'Cámara',
  jazz: 'Jazz',
  rock: 'Rock clásico',
  navidad: 'Navidad',
  fusion: 'Mediterránea y fusión lírica',
  festivales: 'Gestión de festivales',
  otro: 'Otros',
};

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
  revisado: string | null;
  origen?: string;
  enWeb?: boolean;
  huellaWeb?: string;
  textoCarta?: string;
  textoCartaCa?: string;
  prioridad?: 'alta' | 'normal' | 'baja';
  /** false: no se ofrece en las cartas (sigue en el catálogo). */
  enCartas?: boolean;
  dossier?: FichaDossier;
  dossierCa?: FichaDossier;
}

/** La página de una producción en el dossier PDF. */
export interface FichaDossier {
  titulo: string;
  etiqueta: string;
  subtitulo: string;
  equipo: string;
  descripcion: string;
  fichaTecnica: string;
  disponibilidad: string;
  precio: string;
  resumen: string;
  nota: string;
}
export const DOSSIER_VACIO: FichaDossier = { titulo: '', etiqueta: '', subtitulo: '', equipo: '', descripcion: '', fichaTecnica: '', disponibilidad: '', precio: '', resumen: '', nota: '' };

export type TipoEntidad = 'ayuntamiento' | 'auditorio' | 'teatro' | 'festival' | 'otro';
export type EstadoRelacion = 'nueva' | 'en_secuencia' | 'respondio' | 'llamada' | 'reunion' | 'interesado' | 'no_interesado' | 'recontactar' | 'sin_respuesta';
export const NOMBRE_RELACION: Record<EstadoRelacion, string> = {
  nueva: 'Sin contactar',
  en_secuencia: 'En secuencia',
  respondio: 'Ha respondido',
  llamada: 'Llamada hecha',
  reunion: 'Reunión prevista',
  interesado: 'Interesado',
  no_interesado: 'No interesado',
  recontactar: 'Volver a contactar',
  sin_respuesta: 'Sin respuesta (archivada)',
};

export interface Entidad {
  id: string;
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
  noContactar: boolean;
  motivoNoContactar: string | null;
  notas: string;
}

export type Certeza = 'potencial' | 'revisada' | 'confirmada';
export const NOMBRE_CERTEZA: Record<Certeza, string> = { potencial: 'Encaje potencial', revisada: 'Elegibilidad revisada', confirmada: 'Financiación confirmada' };
export type TipoOportunidad = 'subvencion' | 'licitacion' | 'ciclo' | 'gestion_festival' | 'propuesta';
export const NOMBRE_OPORTUNIDAD: Record<TipoOportunidad, string> = {
  subvencion: 'Subvención',
  licitacion: 'Licitación',
  ciclo: 'Ciclo o temporada',
  gestion_festival: 'Gestión integral de festival o ciclo',
  propuesta: 'Propuesta de programación',
};

export interface Oportunidad {
  id: string;
  entidad: string;
  tipo: TipoOportunidad;
  ref: string | null;
  titulo: string;
  espectaculos: string[];
  certeza: Certeza;
  enlaceConfirmacion: string | null;
  estado: 'abierta' | 'cerrada';
  notas: string;
  creado: string;
}

export type EstadoSecuencia = 'activa' | 'pausada' | 'respondida' | 'anulada' | 'sustituida' | 'sin_respuesta';
export const NOMBRE_SECUENCIA: Record<EstadoSecuencia, string> = {
  activa: 'Activa',
  pausada: 'En pausa',
  respondida: 'Detenida: hay respuesta',
  anulada: 'Anulada',
  sustituida: 'Sustituida',
  sin_respuesta: 'Archivada sin respuesta',
};
export type EstadoMensaje = 'borrador' | 'aprobado' | 'programado' | 'enviado' | 'cancelado' | 'descartado';
export const NOMBRE_MENSAJE: Record<EstadoMensaje, string> = {
  borrador: 'Borrador',
  aprobado: 'Aprobado, falta enviarlo',
  programado: 'Programado',
  enviado: 'Enviado',
  cancelado: 'Cancelado',
  descartado: 'Descartado',
};

export interface Mensaje {
  id: string;
  secuencia: string;
  paso: number;
  asunto: string;
  cuerpo: string;
  estado: EstadoMensaje;
  disponibleDesde: string;
  programadoPara: string | null;
  enviadoEn: string | null;
}

export interface Secuencia {
  id: string;
  oportunidad: string;
  entidad: string;
  destinatario: string;
  estado: EstadoSecuencia;
  motivoCierre: string | null;
  creado: string;
  cerrada: string | null;
  mensajes: Mensaje[];
}

export type TipoHistorial = 'carta_enviada' | 'respuesta' | 'llamada' | 'reunion' | 'interesado' | 'no_interesado' | 'recontactar' | 'optout' | 'nota' | 'alerta_llamada' | 'secuencia';
export const NOMBRE_HISTORIAL: Record<TipoHistorial, string> = {
  carta_enviada: 'Envío',
  respuesta: 'Respuesta recibida',
  llamada: 'Llamada hecha',
  reunion: 'Reunión prevista',
  interesado: 'Interesado',
  no_interesado: 'No interesado',
  recontactar: 'Volver a contactar',
  optout: 'Pidió no recibir más comunicaciones',
  nota: 'Nota',
  alerta_llamada: 'Alerta de llamada',
  secuencia: 'Secuencia',
};

export interface EntradaHistorial {
  id: string;
  entidad: string;
  oportunidad: string | null;
  secuencia: string | null;
  tipo: TipoHistorial;
  texto: string;
  fecha: string;
  vence: string | null;
  hecho: boolean;
}

export interface Encaje {
  espectaculo: Espectaculo;
  puntos: number;
  motivos: string[];
  avisos: string[];
}

export interface EspectaculoBreve {
  id: string;
  nombre: string;
  viabilidad?: 'viable' | 'ajustada' | 'pendiente';
  motivo?: string;
}

export interface FichaEntidad {
  entidad: Entidad | null;
  oportunidades: Oportunidad[];
  secuencias: Secuencia[];
  historial: EntradaHistorial[];
  encaje: { amplio: boolean; propuestas: Encaje[] };
  ayudas: { convocatoria: Convocatoria; certeza: Certeza; motivo: string; espectaculos: EspectaculoBreve[] }[];
  licitaciones: { contrato: Contrato; espectaculos: EspectaculoBreve[] }[];
}

export interface TextoLinea {
  titulo: string;
  asunto: string;
  intro: string;
  texto: string;
  cierre: string;
  invitacion: string;
  invitacionHasta: string;
  firma: string;
  dossierTitulo: string;
  dossierSubtitulo: string;
  condiciones: string;
  notaFinal: string;
}
export type LineaCarta = 'opera' | 'sinfonico' | 'camara' | 'popular' | 'navidad';
export const NOMBRE_LINEA_CARTA: Record<LineaCarta, string> = {
  opera: 'Ópera',
  sinfonico: 'Sinfónico-coral y sacra',
  camara: 'Música de cámara',
  popular: 'Jazz, rock y fusión',
  navidad: 'Navidad y Año Nuevo',
};
export interface TextosIdioma {
  saludo: string;
  saludoPersona: string;
  historial: string;
  otrasLineas: string;
  introVarias: string;
  cierreVarias: string;
  tituloVarias: string;
  lineas: Record<LineaCarta, TextoLinea>;
  licitacion: string;
  ayudas: string;
  gestion: string;
  colaboracion: string;
  despedida: string;
  seguimientos: [string, string, string, string];
  despedidaBreve: string;
  asunto: string;
}
/** Enlace al dossier PDF de una línea (todo lo que entra en las cartas) o de un correo concreto. */
export const urlDossierLinea = (l: LineaCarta, idioma: 'es' | 'ca' = 'es', descargar = false) => `/api/crm/dossier/${l}?idioma=${idioma}${descargar ? '&descargar=1' : ''}`;
export const urlDossierMensaje = (id: string, descargar = false) => `/api/crm/mensajes/${id}/dossier${descargar ? '?descargar=1' : ''}`;
export const urlDossierAnexo = (id: string, idioma: 'es' | 'ca' = 'es', descargar = false) => `/api/crm/anexos/${id}/dossier?idioma=${idioma}${descargar ? '&descargar=1' : ''}`;
export const urlDossierPropuesta = (id: string, descargar = false, linea?: LineaCarta) =>
  `/api/crm/propuestas/${id}/dossier?${linea ? `linea=${linea}&` : ''}${descargar ? 'descargar=1' : ''}`;
export const LINEA_DE_TIPO: Record<TipoEspectaculo, LineaCarta> = {
  opera: 'opera',
  sinfonico_coral: 'sinfonico',
  religiosa: 'sinfonico',
  sinfonica: 'sinfonico',
  camara: 'camara',
  fusion: 'popular',
  jazz: 'popular',
  rock: 'popular',
  navidad: 'navidad',
  festivales: 'popular',
  otro: 'popular',
};
/** Las líneas de un correo (la carta combinada presenta varias, con un dossier cada una). Navidad va sola. */
export function lineasDe(espectaculos: { tipo: TipoEspectaculo }[]): LineaCarta[] {
  const ls = [...new Set(espectaculos.map((e) => LINEA_DE_TIPO[e.tipo]))];
  return ls.length > 1 ? ls.filter((l) => l !== 'navidad') : ls;
}
export interface PlantillasCarta {
  es: TextosIdioma;
  ca: TextosIdioma;
}

export interface AjustesCrm {
  remitente: string;
  organizacion: string;
  email: string;
  telefono: string;
  web: string;
  firma: string;
  firmaCa?: string;
  zona?: string;
  cargo?: string;
  diasEntreEnvios: number;
  plantillas: PlantillasCarta;
  obrasPorCorreo?: number;
  obrasPorTipo?: number;
  afines?: boolean;
  envioAutomatico?: boolean;
  limiteDiario?: number;
  automaticoDesde?: string | null;
  anexos?: Anexo[];
  campanas?: Campana[];
}

/** Portada y final de un anexo a medida en un idioma; lo vacío sale de la línea principal. */
export interface TextosAnexo {
  titulo: string;
  subtitulo: string;
  condiciones: string;
  notaFinal: string;
}
/** Dossier a medida con producciones de líneas distintas. */
export interface Anexo {
  id: string;
  nombre: string;
  espectaculos: string[];
  es: TextosAnexo;
  ca: TextosAnexo;
}
/** La carta de una campaña en un idioma; lo vacío sale de la carta de la línea. */
export interface CartaCampana {
  asunto: string;
  intro: string;
  texto: string;
  cierre: string;
}
/** Unas producciones, a un territorio, con su carta y su anexo. */
export interface Campana {
  id: string;
  nombre: string;
  espectaculos: string[];
  ccaa: string[];
  provincias: string[];
  anexo: string | null;
  es: CartaCampana;
  ca: CartaCampana;
}

export type MensajeBandeja = Mensaje & { entidad: Entidad; oportunidad: Oportunidad; destinatario: string; secuenciaEstado?: string };
export type Pendiente = EntradaHistorial & { entidadDatos: Entidad };

export interface AlertaCrm {
  entidad: { id: string; nombre: string; ref: string | null };
  oportunidades: { id: string; titulo: string }[];
  tipo: 'convocatoria' | 'licitacion';
  ref: string;
  titulo: string;
  fecha: string | null;
  espectaculos: { id: string; nombre: string }[];
}

export interface PropuestaPreparada {
  id: string;
  ref: string;
  nombre: string;
  municipio: string | null;
  provincia: string | null;
  ccaa: string | null;
  persona: string | null;
  cargo: string | null;
  destinatario: string;
  telefono: string | null;
  revisarEmail: string | null;
  idioma: 'es' | 'ca';
  motivos: string[];
  /** Estilos que ha programado (de más a menos). */
  historial?: ('opera' | 'clasica' | 'jazz')[];
  espectaculos: { id: string; nombre: string; tipo: TipoEspectaculo; motivos: string[]; avisos: string[] }[];
  ayudas: { id: string; titulo: string; fin: string | null }[];
  licitaciones: { id: string; titulo: string; fin: string | null }[];
  gestion: string[];
  /** Campaña de la que sale, si sale de una. */
  campana?: string | null;
  asunto: string;
  cuerpo: string;
  puntos: number;
}

export interface Estadisticas {
  propuestas: { total: number; pendientes: number; aceptadas: number; descartadas: number };
  entidades: { contactadas: number; respuesta: number; reunion: number; interesadas: number; noInteresadas: number; sinRespuesta: number; noContactar: number };
  actividad: { correos: number; llamadas: number; respuestas: number };
  porPaso: { paso: number; respuestas: number }[];
  porTipo: { tipo: TipoEspectaculo; contactadas: number; respuesta: number }[];
  porCcaa: { ccaa: string; contactadas: number; respuesta: number }[];
  diasHastaRespuesta: number | null;
  respuestasConFecha: number;
  semanas: { semana: string; correos: number; respuestas: number; llamadas: number }[];
}

export interface Panel {
  puesta: { catalogo: number; completas: number; plantillas: boolean; firma: boolean };
  propuestas: number;
  embudo: { preparadas: number; contactadas: number; respuesta: number; reunion: number; interesadas: number };
  llamar: Pendiente[];
  alertas: AlertaCrm[];
  bandeja: { total: number; items: MensajeBandeja[] };
  respuestas: Pendiente[];
  ayudas: { convocatoria: Convocatoria; certeza: Certeza; espectaculos: EspectaculoBreve[] }[];
  licitaciones: { contrato: Contrato; espectaculos: EspectaculoBreve[] }[];
  catalogo: number;
  /** Subvenciones que interesan con algo en las próximas dos semanas. */
  solicitudes?: FechaSolicitud[];
  /** Solicitudes preparadas con IA en la última semana. */
  preparadasIa?: { id: string; titulo: string; organo: string; fecha: string }[];
}

export class ErrorCrm extends Error {
  constructor(
    message: string,
    readonly estado: number,
    readonly detalle?: { conflicto?: boolean; secuencias?: Secuencia[] },
  ) {
    super(message);
  }
}

async function pedir<T>(ruta: string, metodo = 'GET', cuerpo?: unknown): Promise<T> {
  const r = await fetch(`/api/crm${ruta}`, { method: metodo, headers: { 'Content-Type': 'application/json' }, body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo) });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new ErrorCrm(j?.error ?? `Error ${r.status}`, r.status, j?.detalle);
  return j as T;
}

/** Una ayuda que podría pedir la entidad, con el análisis «¿nos sirve?». */
export interface AyudaEntidad {
  id: string;
  codigoBdns: string;
  titulo: string;
  organo: string;
  ambito: string;
  presupuesto: number | null;
  plazo: { estado: string; texto: string; nota?: string; dias: number | null; urgente: boolean };
  proxima: string | null;
  cuanto: { importeMaximo: number | null; porcentajeMaximo: number | null };
  urlBases: string | null;
  /** Cuándo empezar a preparar, cuándo abre (o se espera) y cuándo cierra; solo si interesa. */
  fechas: FechaSolicitud[];
  /** Cuándo se preparó la solicitud con IA (con las producciones propuestas), si ya se ha hecho. */
  preparadaIa?: string | null;
  /** El veredicto de la IA al leer las bases (manda sobre el automático). */
  ia?: { veredicto: 'si' | 'quiza' | 'no'; motivo: string; creado: string } | null;
  analisis: {
    veredicto: 'si' | 'quiza' | 'no';
    aFavor: string[];
    dudas: string[];
    descarte: string | null;
    producciones: { id: string; nombre: string; precio: number; cubre: number | null; recomendada: boolean; motivo: string }[];
  };
}
/** Una fecha del calendario de solicitudes. */
export interface FechaSolicitud {
  fecha: string;
  tipo: 'preparar' | 'abre' | 'prevista' | 'cierra';
  estimada: boolean;
  yaTocaba?: boolean;
  ayuda: { id: string; titulo: string; organo: string; veredicto: 'si' | 'quiza' | 'no' };
}
/** Lo que devuelve la IA al leer las bases (fase 2). */
export interface LecturaIa {
  resultado: {
    veredicto: 'si' | 'quiza' | 'no';
    motivo: string;
    requisitosClave: string[];
    importeMaximo: number | null;
    porcentajeMaximo: number | null;
    plazo: string;
    presentacion: string;
    documentacion: string[];
    criterios: { criterio: string; puntos: number | null }[];
    memoria: string;
    carta: string;
    avisos: string[];
  };
  uso: { entrada: number; salida: number; coste: number };
  modelo: string;
  recortada: boolean;
  generada: string;
  guardada: boolean;
  /** Lo gastado este mes (con esta lectura) y el tope mensual, en dólares. */
  gastadoMes?: number;
  tope?: number;
}
/** La carpeta de una solicitud, para revisar. */
export interface Solicitud {
  idioma: 'es' | 'ca';
  importe: number | null;
  coste: number;
  carta: string;
  memoria: string;
  presupuesto: string;
  presentacion: string;
}

export const crm = {
  ayudasEntidad: () => pedir<{ items: AyudaEntidad[] }>('/ayudas-entidad'),
  leerConIa: (id: string, producciones: string[], idioma?: 'es' | 'ca', rehacer = false) =>
    pedir<LecturaIa>(`/ayudas-entidad/${encodeURIComponent(id)}/ia`, 'POST', { producciones, idioma, rehacer }),
  ayudaEntidad: (id: string) => pedir<AyudaEntidad>(`/ayudas-entidad/${encodeURIComponent(id)}`),
  solicitud: (id: string, producciones: string[], idioma?: 'es' | 'ca') =>
    pedir<Solicitud>(`/ayudas-entidad/${encodeURIComponent(id)}/solicitud?producciones=${producciones.map(encodeURIComponent).join(',')}${idioma ? `&idioma=${idioma}` : ''}`),
  panel: () => pedir<Panel>('/panel'),
  ajustes: () => pedir<{ ajustes: AjustesCrm; envioConectado: boolean; cupoHoy: number; buzonConectado?: boolean; iaConectada?: boolean }>('/ajustes'),
  guardarAjustes: (a: AjustesCrm) => pedir('/ajustes', 'PUT', a),
  catalogo: () => pedir<{ items: Espectaculo[] }>('/catalogo'),
  guardarEspectaculo: (e: Omit<Espectaculo, 'id'>, id?: string) => pedir<{ id: string }>(id ? `/catalogo/${id}` : '/catalogo', id ? 'PUT' : 'POST', e),
  borrarEspectaculo: (id: string) => pedir(`/catalogo/${id}`, 'DELETE'),
  importarCatalogo: () => pedir<{ nuevos: number; actualizados: number; retirados: number; sinCambios: number }>('/catalogo/importar', 'POST', {}),
  entidades: () => pedir<{ items: Entidad[] }>('/entidades'),
  ficha: (id: string) => pedir<FichaEntidad>(`/entidades/${id}`),
  fichaRef: (ref: string) => pedir<FichaEntidad>(`/ref/${encodeURIComponent(ref)}`),
  crearEntidad: (datos: Partial<Entidad>) => pedir<Entidad>('/entidades', 'POST', datos),
  guardarEntidad: (id: string, datos: Partial<Entidad>) => pedir<Entidad>(`/entidades/${id}`, 'PUT', datos),
  anotar: (id: string, a: { tipo: TipoHistorial; texto?: string; oportunidad?: string | null; vence?: string | null }) => pedir(`/entidades/${id}/anotar`, 'POST', a),
  corregirEstado: (id: string, c: { estadoRelacion?: EstadoRelacion; noContactar?: boolean }) => pedir(`/entidades/${id}/estado`, 'POST', c),
  propuestas: () => pedir<{ items: PropuestaPreparada[] }>('/propuestas'),
  contadores: () => pedir<{ bandeja: number; propuestas: number }>('/contadores'),
  cargarPlantillasArsvia: () => pedir<{ textos: number; creadas: number; apartadas: number; reescritas: number; aMano: number }>('/plantillas/arsvia', 'POST', {}),
  reescribirPropuestas: () => pedir<{ reescritas: number; aMano: number }>('/propuestas/reescribir', 'POST', {}),
  guardarZona: (zona: string) => pedir<{ zona: string }>('/zona', 'PUT', { zona }),
  rehacerPropuestas: (limite: number, campana?: string) => pedir<{ borradas: number; nuevas: number }>('/propuestas/rehacer', 'POST', { limite, campana }),
  prepararPropuestas: (limite: number, ccaa: string, campana?: string) => pedir<{ nuevas: number }>('/propuestas/preparar', 'POST', { limite, ccaa, campana }),
  guardarAnexos: (anexos: Anexo[]) => pedir<{ anexos: Anexo[] }>('/anexos', 'PUT', { anexos }),
  guardarCampanas: (campanas: Campana[]) => pedir<{ campanas: Campana[] }>('/campanas', 'PUT', { campanas }),
  territorio: () => pedir<{ items: { ccaa: string; provincias: string[] }[] }>('/territorio'),
  guardarPropuesta: (id: string, c: { asunto: string; cuerpo: string; destinatario: string }) => pedir(`/propuestas/${id}`, 'PUT', c),
  aceptarTodas: (ids: string[]) => pedir<{ aceptadas: number; porRevisar: number }>('/propuestas/aceptar-todas', 'POST', { ids }),
  descartarPropuesta: (id: string) => pedir(`/propuestas/${id}/descartar`, 'POST', {}),
  aceptarPropuesta: (id: string, c: { asunto: string; cuerpo: string; destinatario: string }) =>
    pedir<{ mensaje: Mensaje; entidad: Entidad }>(`/propuestas/${id}/aceptar`, 'POST', c),
  descartarAlerta: (entidad: string, ref: string) => pedir('/alertas/descartar', 'POST', { entidad, ref }),
  hecho: (id: string, hecho = true) => pedir(`/historial/${id}/hecho`, 'POST', { hecho }),
  posponer: (id: string, dias: number) => pedir(`/historial/${id}/posponer`, 'POST', { dias }),
  descartarTarea: (id: string) => pedir(`/historial/${id}/descartar`, 'POST', {}),
  crearOportunidad: (o: { entidad: string; tipo: TipoOportunidad; titulo: string; ref?: string | null; espectaculos: string[]; certeza?: Certeza; notas?: string }) =>
    pedir<Oportunidad>('/oportunidades', 'POST', o),
  actualizarOportunidad: (id: string, c: Partial<Pick<Oportunidad, 'certeza' | 'enlaceConfirmacion' | 'espectaculos' | 'estado' | 'notas'>>) => pedir<Oportunidad>(`/oportunidades/${id}`, 'PUT', c),
  abrirSecuencia: (oportunidad: string, destinatario: string, decision?: 'sustituir' | 'nueva') => pedir<{ secuencia: Secuencia; mensaje: Mensaje }>('/secuencias', 'POST', { oportunidad, destinatario, decision }),
  pausar: (id: string) => pedir(`/secuencias/${id}/pausar`, 'POST', {}),
  reanudar: (id: string) => pedir(`/secuencias/${id}/reanudar`, 'POST', {}),
  estadisticas: () => pedir<Estadisticas>('/estadisticas'),
  enviados: () => pedir<{ items: MensajeBandeja[] }>('/enviados'),
  bandeja: () => pedir<{ items: MensajeBandeja[]; envioConectado: boolean; automatico?: boolean }>('/bandeja'),
  editar: (id: string, asunto: string, cuerpo: string) => pedir(`/mensajes/${id}`, 'PUT', { asunto, cuerpo }),
  aprobar: (id: string, programarPara?: string) => pedir(`/mensajes/${id}/aprobar`, 'POST', { programarPara }),
  cancelar: (id: string) => pedir(`/mensajes/${id}/cancelar`, 'POST', {}),
  descartar: (id: string) => pedir(`/mensajes/${id}/descartar`, 'POST', {}),
  enviado: (id: string) => pedir(`/mensajes/${id}/enviado`, 'POST', {}),
  vistaPrevia: (cuerpo: string, origen: { propuesta?: string; mensaje?: string } = {}) => pedir<{ html: string }>('/vista-previa', 'POST', { cuerpo, ...origen }),
  /** Lo envía la web al momento (con el dossier en el primero) y empiezan a contar los días del siguiente. */
  enviarAhora: (id: string) => pedir<{ enviado: boolean; hoy?: number; cupo?: number }>(`/mensajes/${id}/enviar`, 'POST', {}),
  encajeConvocatoria: (id: string) => pedir<{ espectaculos: Encaje[] }>(`/encaje/convocatoria/${encodeURIComponent(id)}`),
  encajeContrato: (id: string) => pedir<{ espectaculos: (Encaje & { viabilidad: 'viable' | 'ajustada' | 'pendiente'; motivoViabilidad: string })[] }>(`/encaje/contrato/${encodeURIComponent(id)}`),
};

/** mailto con el correo ya redactado: se envía desde el programa de correo del usuario. */
/** El texto sin las marcas de formato (**negrita**, «## título»): para abrirlo o copiarlo en otro programa de correo. */
export const sinFormato = (t: string) => t.replace(/\*\*(.+?)\*\*/g, '$1').replace(/^##\s+/gm, '');
export const enlaceCorreo = (para: string, asunto: string, cuerpo: string) =>
  `mailto:${encodeURIComponent(para)}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(sinFormato(cuerpo))}`;

/** Zonas para las propuestas: «resto» es toda España menos Cataluña; también vale una comunidad concreta. */
export const ZONAS = [
  { valor: '', nombre: 'Toda España' },
  { valor: 'resto', nombre: 'Resto de España (sin Cataluña)' },
  { valor: 'cataluna', nombre: 'Cataluña' },
];
/** Si una comunidad cae en la zona elegida (mismo criterio que el servidor). */
export function enZona(ccaa: string | null | undefined, zona: string): boolean {
  const cat = /catalu/i.test(ccaa ?? '');
  return !zona ? true : zona === 'resto' ? !cat : zona === 'cataluna' ? cat : ccaa === zona;
}
