// «¿Nos sirve esta ayuda?»: el análisis automático de cada convocatoria para la entidad que la pediría (ArsVia: una
// asociación sin ánimo de lucro con sede en Sitges). Sin IA y sin coste: usa la clasificación de la BDNS, el extracto
// del boletín y lo que la ficha (básica o leída de las bases) saca de las bases. Nada se inventa: lo que no consta se
// dice como duda («revisad las bases»), no como un sí.
//
// Veredicto:
// - «no»: hay un motivo claro (no admite asociaciones, es para comprar material, exige sede en otra comunidad...).
// - «sí»: admite asociaciones, el territorio no es un problema y no queda nada importante por comprobar.
// - «quizá»: encaja, pero hay algo que mirar en las bases (domicilio, estilo, importe...).

import type { Accion } from '../accion.js';
import type { Convocatoria, Estilo, FormaJuridica } from '../tipos.js';
import type { Espectaculo } from './tipos.js';

/** Quién pide la ayuda. */
export interface Solicitante {
  forma: FormaJuridica;
  ccaa: string;
  provincia: string;
  municipio: string;
}

/** ArsVia: asociación sin ánimo de lucro con domicilio fiscal en Sitges (Barcelona). */
export const ARSVIA: Solicitante = { forma: 'asociacion', ccaa: 'Cataluña', provincia: 'Barcelona', municipio: 'Sitges' };

export type Veredicto = 'si' | 'quiza' | 'no';

export interface ProduccionQueCabe {
  id: string;
  nombre: string;
  /** Caché de referencia (el mínimo de la ficha). */
  precio: number;
  /** Lo que la ayuda podría cubrir de ese caché (importe máximo y porcentaje); null si las bases no lo dicen. */
  cubre: number | null;
  /** La app la propone para esta solicitud (y la deja marcada). */
  recomendada: boolean;
  /** Por qué se propone (o por qué no). */
  motivo: string;
}

export interface AnalisisAyuda {
  veredicto: Veredicto;
  /** Por qué encaja. */
  aFavor: string[];
  /** Lo que hay que comprobar en las bases. */
  dudas: string[];
  /** Por qué no sirve (solo con veredicto «no»). */
  descarte: string | null;
  producciones: ProduccionQueCabe[];
}

/** Textos de la convocatoria en los que se buscan los requisitos (extracto del boletín y ficha de las bases). */
export interface TextosAyuda {
  /** Apartado de beneficiarios y requisitos. */
  beneficiarios: string;
  /** Apartado de objeto o finalidad. */
  objeto: string;
}

const ESTILO_DE_TIPO: Partial<Record<Espectaculo['tipo'], Estilo>> = { opera: 'opera', sinfonico_coral: 'clasica', sinfonica: 'clasica', religiosa: 'clasica', camara: 'clasica', jazz: 'jazz', navidad: 'clasica' };
const NOMBRE_ESTILO: Record<Estilo, string> = { jazz: 'jazz', clasica: 'música clásica', opera: 'ópera' };

const normal = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Para qué no sirve a una entidad que hace conciertos: comprar cosas, obras, becas, estudios... */
const OBJETO_AJENO: [RegExp, string][] = [
  [/\b(adquisici[oó]n|compra|adquisici[oó]|adquirir)\b[^.]{0,60}\b(instrument|material|equip|vestuari|mobiliari|vehicul|bien)/, 'es para comprar instrumentos, material o equipamiento'],
  [/\bequipament|\bequipamiento\b|\binversi[oó]n(es)?\b|\binversions?\b/, 'es para equipamiento o inversiones'],
  // «Obras» sola no: en música suelen ser obras musicales.
  [/\bobras? de (reforma|construcci|rehabilitaci|mejora|adecuaci|acondicionamiento)|\brehabilitaci|\breforma (de|del) (local|edifici|sede|seu)|\binfraestructur|\bconstrucci[oó]n\b/, 'es para obras o infraestructuras'],
  [/\bbecas?\b|\bbeques?\b|\bmatr[ií]cul|\bestudis?\b de (grau|master)|\bestudios? (superiores|de grado|de m[aá]ster)/, 'es una beca o ayuda al estudio'],
  [/\bpremios?\b|\bpremis?\b|\bconcursos? (internacional|nacional|de (grupos|piano|m[uú]sica|composici|interpretaci|j[oó]venes))|\bconcurs (internacional|de m[uú]sica)|\bcertamen\b/, 'es un premio o concurso'],
  [/\binvestigaci[oó]n\b|\brecerca\b|\btesis\b/, 'es para investigación'],
  [/\bfuncionament\b|\bgastos de funcionamiento\b|\bgastos corrientes de (la sede|las entidades)/, 'es solo para gastos de funcionamiento de la entidad'],
];

/** El texto de beneficiarios nombra a las asociaciones o entidades sin ánimo de lucro. */
const ASOCIACIONES = /\b(asociacion|associacio|entidades (culturales )?sin animo|entitats sense anim|sin animo de lucro|sense anim de lucre|fundacion|fundacio)/;

/** Exige estar domiciliado o registrado en el territorio (no basta con actuar allí). */
const DOMICILIO =
  /\b(domicili|sede social|seu social|con sede en|amb seu (social )?a|radicad|empadronad|establecid[ao]s? en|ubicad[ao]s? en|inscrit[ao]s? en el registro (municipal|de asociaciones de)|registre municipal|registro municipal|que tengan su sede|que tinguin la seu|vecin|ve[iï]ns?\b)/;
/** Pide que la actividad se haga en el territorio (posible con una gira allí). */
const ACTIVIDAD_EN = /\b(se (realicen|desarrollen|celebren|lleven a cabo) en|que tengan lugar en|tinguin lloc a|es (realitzin|desenvolupin|celebrin) a|en el (municipio|t[eé]rmino municipal)|al municipi)/;

/** Lo que podría cubrir de un caché: el porcentaje del caché, sin pasar del importe máximo. */
export function cubreDe(precio: number, importeMaximo: number | null, porcentajeMaximo: number | null): number | null {
  if (importeMaximo == null && porcentajeMaximo == null) return null;
  const porPorcentaje = porcentajeMaximo != null ? (precio * porcentajeMaximo) / 100 : precio;
  return Math.round(importeMaximo != null ? Math.min(importeMaximo, porPorcentaje) : porPorcentaje);
}

const euros = (n: number) => `${Math.round(n).toLocaleString('es-ES')} €`;

export function analizarAyuda(
  c: Convocatoria,
  accion: Pick<Accion, 'cuanto' | 'plazo'>,
  textos: TextosAyuda,
  catalogo: Espectaculo[],
  s: Solicitante = ARSVIA,
): AnalisisAyuda {
  const aFavor: string[] = [];
  const dudas: string[] = [];
  const cl = c.clasificacion;
  const no = (motivo: string): AnalisisAyuda => ({ veredicto: 'no', aFavor, dudas, descarte: motivo, producciones: [] });

  // 1. Concesión directa, o para quien contrata (ayuntamientos, festivales): no la pide ArsVia.
  if (c.tipo === 'directa') return no('Es una concesión directa a una entidad concreta: no se puede pedir');
  if (cl.destino === 'programadores' || (cl.beneficiarios.entidadesLocales && !cl.beneficiarios.sinAnimoLucro))
    return no('La piden ayuntamientos o quien programa: sirve para ofrecerles conciertos, no para pedirla');
  if (cl.descarte) return no(cl.descarte);

  // 2. Quién la puede pedir.
  const b = cl.beneficiarios;
  const esEmpresa = s.forma === 'autonomo' || s.forma === 'sociedad';
  let admitida = esEmpresa ? b.empresas : b.sinAnimoLucro;
  // La BDNS a veces apunta un solo tipo de beneficiario: si el extracto nombra a las asociaciones, se mira en las bases.
  if (admitida === false && !esEmpresa && ASOCIACIONES.test(normal(textos.beneficiarios))) {
    admitida = null;
    dudas.push('La BDNS no la marca para asociaciones, pero el extracto las menciona: comprobadlo en las bases');
  } else if (admitida === false) return no(esEmpresa ? 'No admite empresas ni autónomos' : 'No admite asociaciones ni entidades sin ánimo de lucro');
  else if (admitida === true) aFavor.push(esEmpresa ? 'Admite empresas y autónomos' : 'Admite asociaciones sin ánimo de lucro');
  else dudas.push('No consta si admite asociaciones: revisad el apartado de beneficiarios');

  // 3. Qué financia.
  // Si lo dice el título, no sirve; si solo aparece en el objeto (entre otras cosas que financia), se avisa.
  const titulo = normal(c.titulo);
  for (const [patron, motivo] of OBJETO_AJENO) if (patron.test(titulo)) return no(`No es para conciertos: ${motivo}`);
  const objeto = normal(textos.objeto);
  const tambien = OBJETO_AJENO.filter(([patron]) => patron.test(objeto)).map(([, motivo]) => motivo.replace(/^es (para |un |una )?/, ''));
  if (tambien.length) dudas.push(`El objeto también habla de ${tambien.join('; ')}: comprobad que financia conciertos`);

  // 4. Estilo.
  const estilosCatalogo = new Set(catalogo.map((e) => ESTILO_DE_TIPO[e.tipo]).filter((x): x is Estilo => !!x));
  if (cl.musical) {
    const compatibles = cl.estilosCompatibles.filter((e) => estilosCatalogo.has(e));
    if (cl.estilosCompatibles.length && !compatibles.length) return no(`Es para otros estilos de música (${cl.otrosGeneros.join(', ') || 'no los de vuestro catálogo'})`);
    aFavor.push(cl.estilosExplicitos.length ? `Menciona ${cl.estilosExplicitos.map((e) => NOMBRE_ESTILO[e]).join(', ')}` : 'Ayuda de música sin restricción de estilo');
  } else if (cl.culturaGeneral) {
    dudas.push('Ayuda general de cultura: un concierto puede encajar, pero no es solo para música');
  }

  // 5. Territorio. Fuera de Cataluña también vale si no exige tener la sede allí.
  const requisitos = normal(`${textos.beneficiarios}\n${textos.objeto}`);
  const enSuTerritorio = c.ambitoNacional || (c.ccaa.includes(s.ccaa) && (!c.provincias.length || c.provincias.includes(s.provincia)));
  const local = c.administracion === 'local';
  const deSuMunicipio = local && normal(c.organo).includes(normal(s.municipio));
  if (local && !deSuMunicipio) {
    // Un ayuntamiento o una diputación: casi siempre para entidades de allí, aunque la BDNS diga «toda España».
    if (DOMICILIO.test(requisitos)) return no(`Exige tener la sede o estar registrado en el territorio de ${c.organo}`);
    dudas.push(`La convoca un ente local (${c.organo}): suelen ser solo para entidades de allí. Comprobad que no lo exige`);
  } else if (c.ambitoNacional) aFavor.push('Sin restricción territorial');
  else if (!c.ccaa.length) dudas.push('La BDNS no indica el ámbito territorial: revisad las bases');
  if (!local && !c.ambitoNacional && c.ccaa.length) {
    const donde = (c.provincias.length ? c.provincias : c.ccaa).join(', ');
    if (enSuTerritorio) aFavor.push(`Ámbito: ${donde}`);
    else if (DOMICILIO.test(requisitos)) return no(`Exige tener la sede o estar registrado en ${donde}`);
    else if (ACTIVIDAD_EN.test(requisitos)) dudas.push(`Las actividades se tienen que hacer en ${donde}: posible si hacéis los conciertos allí`);
    else dudas.push(`Es de ${donde}: no consta que exija tener la sede allí, comprobadlo en las bases`);
  }

  // 6. Dinero y producciones que caben.
  const { importeMaximo, porcentajeMaximo } = accion.cuanto;
  if (importeMaximo != null) aFavor.push(`Hasta ${euros(importeMaximo)} por solicitud`);
  if (porcentajeMaximo != null) aFavor.push(`Cubre hasta el ${porcentajeMaximo} % del presupuesto`);
  if (importeMaximo == null && porcentajeMaximo == null) dudas.push('No consta el importe máximo ni el porcentaje: miradlo en las bases');
  else if (importeMaximo != null && importeMaximo < 1500) dudas.push(`Importe pequeño (${euros(importeMaximo)}): valorad si compensa el trabajo`);
  const producciones = catalogo
    .filter((e) => e.enCartas !== false && e.precioMin != null && ESTILO_DE_TIPO[e.tipo] && (!cl.musical || cl.estilosCompatibles.includes(ESTILO_DE_TIPO[e.tipo]!) || !cl.estilosCompatibles.length))
    .map((e) => ({ id: e.id, nombre: e.nombre, precio: e.precioMin!, cubre: cubreDe(e.precioMin!, importeMaximo, porcentajeMaximo), estilo: ESTILO_DE_TIPO[e.tipo]! }))
    .sort((a, b) => (b.cubre ?? 0) - (a.cubre ?? 0) || a.precio - b.precio);
  // Las que se proponen: las del estilo que nombra la convocatoria; si no nombra ninguno, las dos que más aprovechan
  // la ayuda (o, sin importe conocido, las dos de caché más bajo, más fáciles de cubrir).
  const explicitos = cl.estilosExplicitos.filter((e) => estilosCatalogo.has(e));
  const conImporte = producciones.some((p) => p.cubre != null);
  const porDefecto = new Set((conImporte ? producciones : [...producciones].sort((a, b) => a.precio - b.precio)).slice(0, 2).map((p) => p.id));
  const propuestas: ProduccionQueCabe[] = producciones
    .map(({ estilo, ...p }) => {
      if (explicitos.length) {
        const recomendada = explicitos.includes(estilo);
        return { ...p, recomendada, motivo: recomendada ? `Es de ${NOMBRE_ESTILO[estilo]}, que la convocatoria nombra` : `La convocatoria nombra ${explicitos.map((e) => NOMBRE_ESTILO[e]).join(' y ')}` };
      }
      const recomendada = porDefecto.has(p.id);
      const motivo =
        p.cubre != null
          ? `Cubriría ${euros(p.cubre)} de un caché de ${euros(p.precio)}${recomendada ? ': de las que más aprovechan la ayuda' : ''}`
          : recomendada
            ? 'Caché más bajo: más fácil de cubrir con la ayuda (las bases no dicen el importe)'
            : 'También encaja por estilo';
      return { ...p, recomendada, motivo };
    })
    .sort((a, b) => Number(b.recomendada) - Number(a.recomendada));
  // Proyectos en catalán: no se sabe qué producciones se hacen en catalán; se avisa.
  if (/\b(lengua catalana|llengua catalana|en catalan|en catala\b|occitan|occita\b|aranes)/.test(normal(`${c.titulo}\n${textos.objeto}`)))
    dudas.push('Pide proyectos en catalán (u occitano): elegid producciones que se hagan o se canten en catalán');

  // El plazo no cambia el veredicto: una ayuda cerrada que se repite cada año es para preparar la próxima edición.
  const importantes = dudas.filter((d) => !/^Importe pequeño|^No consta el importe/.test(d));
  return { veredicto: admitida === true && !importantes.length ? 'si' : 'quiza', aFavor, dudas, descarte: null, producciones: propuestas };
}

// ---------- Calendario de solicitudes ----------

export type TipoFecha = 'preparar' | 'abre' | 'prevista' | 'cierra';

export interface FechaSolicitud {
  /** aaaa-mm-dd (las previstas, el día 1 de su mes). */
  fecha: string;
  tipo: TipoFecha;
  /** Estimada por los años anteriores o por el texto del plazo, no publicada. */
  estimada: boolean;
  /** «Empezar a preparar» que ya tocaba: se muestra hoy, pero no se vuelve a avisar cada día. */
  yaTocaba?: boolean;
  ayuda: { id: string; titulo: string; organo: string; veredicto: Veredicto };
}

/** Días antes de que abra el plazo para empezar a preparar la solicitud. */
export const DIAS_PREPARAR = 30;
const masDias = (iso: string, dias: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + dias * 86_400_000).toISOString().slice(0, 10);

/**
 * Las fechas de una ayuda que interesa: cuándo empezar a prepararla (un mes antes de que abra), cuándo abre (o
 * cuándo se espera la próxima edición) y cuándo cierra. Solo las de hoy en adelante.
 */
export function fechasDe(
  ayuda: FechaSolicitud['ayuda'],
  eventos: { tipo: 'abre' | 'cierra' | 'prevista'; fecha: string; aproximada?: boolean }[],
  hoy = new Date(),
): FechaSolicitud[] {
  const dia = hoy.toISOString().slice(0, 10);
  const fuera: FechaSolicitud[] = [];
  for (const e of eventos) {
    const fecha = e.tipo === 'prevista' ? `${e.fecha.slice(0, 7)}-01` : e.fecha;
    const estimada = e.tipo === 'prevista' || !!e.aproximada;
    fuera.push({ fecha, tipo: e.tipo, estimada, ayuda });
    if (e.tipo !== 'cierra') {
      // Si ya ha pasado el momento de empezar, se empieza hoy.
      const preparar = masDias(fecha, -DIAS_PREPARAR);
      fuera.push({ fecha: preparar < dia ? dia : preparar, tipo: 'preparar', estimada, ayuda, ...(preparar < dia && { yaTocaba: true }) });
    }
  }
  return fuera.filter((f) => f.fecha >= dia).sort((a, b) => a.fecha.localeCompare(b.fecha));
}

/** Lo que hay que avisar hoy: empezar a preparar, que abre, o que cierra en 7 días (o mañana). */
export function avisosDeHoy(fechas: FechaSolicitud[], hoy = new Date()): FechaSolicitud[] {
  const dia = hoy.toISOString().slice(0, 10);
  return fechas.filter(
    (f) =>
      (f.tipo === 'preparar' && f.fecha === dia && !f.yaTocaba) ||
      ((f.tipo === 'abre' || f.tipo === 'prevista') && f.fecha === dia) ||
      (f.tipo === 'cierra' && (f.fecha === masDias(dia, 7) || f.fecha === masDias(dia, 1))),
  );
}
