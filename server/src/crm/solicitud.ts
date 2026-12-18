// La carpeta de una solicitud de subvención, lista para revisar: carta de presentación, memoria del proyecto,
// presupuesto y cómo presentarla. Sin IA: se monta con los datos de la convocatoria (BDNS, extracto, bases) y con las
// fichas de las producciones del catálogo. Lo que la app no sabe (NIF, representante legal, otras fuentes de
// ingresos...) queda entre corchetes para completarlo; no se inventa nada.

import type { Accion } from '../accion.js';
import type { Convocatoria } from '../tipos.js';
import { cubreDe } from './ayudasEntidad.js';
import type { AjustesCrm, Espectaculo } from './tipos.js';

export interface Solicitud {
  idioma: 'es' | 'ca';
  /** Importe que se pide (null si las bases no dan importe ni porcentaje). */
  importe: number | null;
  coste: number;
  carta: string;
  memoria: string;
  presupuesto: string;
  presentacion: string;
}

const euros = (n: number) => `${Math.round(n).toLocaleString('es-ES')} €`;
const fecha = (d: Date, idioma: 'es' | 'ca') => d.toLocaleDateString(idioma === 'ca' ? 'ca-ES' : 'es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' });
const lista = (xs: string[], y: string) => (xs.length <= 1 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} ${y} ${xs.at(-1)}`);

/** En catalán si la convoca una administración catalana; si no, en castellano. */
export function idiomaSolicitud(c: Convocatoria): 'es' | 'ca' {
  return !c.ambitoNacional && c.ccaa.length > 0 && c.ccaa.every((x) => /catalu/i.test(x)) ? 'ca' : 'es';
}

const T = {
  es: {
    a: 'A la atención de',
    asunto: 'Asunto: Solicitud de subvención',
    saludo: 'Estimados señores:',
    entidad: (org: string) =>
      `${org} es una asociación sin ánimo de lucro con domicilio en Sitges (Barcelona) que produce y distribuye proyectos de música clásica, ópera y jazz.`,
    pedimos: (conv: string, proyecto: string, prods: string | null) =>
      `Por medio de la presente, solicitamos una subvención en el marco de la convocatoria «${conv}» para el proyecto «${proyecto}»${prods ? `, que comprende ${prods}` : ''}.`,
    presupuesto: (coste: string, importe: string | null, max: string | null) =>
      `El presupuesto total del proyecto es de ${coste}${importe ? ` y solicitamos una ayuda de ${importe}` : ' y solicitamos una ayuda de [importe]'}${max ? `, dentro del máximo de ${max} que establecen las bases` : ''}.`,
    adjuntos: 'Adjuntamos la memoria del proyecto, el presupuesto y la documentación que piden las bases.',
    disposicion: 'Quedamos a su disposición para ampliar cualquier información.',
    despedida: 'Atentamente,',
    y: 'y',
  },
  ca: {
    a: "A l'atenció de",
    asunto: 'Assumpte: Sol·licitud de subvenció',
    saludo: 'Benvolguts senyors,',
    entidad: (org: string) =>
      `${org} és una associació sense ànim de lucre amb domicili a Sitges (Barcelona) que produeix i distribueix projectes de música clàssica, òpera i jazz.`,
    pedimos: (conv: string, proyecto: string, prods: string | null) =>
      `Per mitjà d'aquesta carta, sol·licitem una subvenció en el marc de la convocatòria «${conv}» per al projecte «${proyecto}»${prods ? `, que inclou ${prods}` : ''}.`,
    presupuesto: (coste: string, importe: string | null, max: string | null) =>
      `El pressupost total del projecte és de ${coste}${importe ? ` i sol·licitem un ajut de ${importe}` : ' i sol·licitem un ajut de [import]'}${max ? `, dins del màxim de ${max} que estableixen les bases` : ''}.`,
    adjuntos: 'Adjuntem la memòria del projecte, el pressupost i la documentació que demanen les bases.',
    disposicion: 'Restem a la vostra disposició per ampliar qualsevol informació.',
    despedida: 'Cordialment,',
    y: 'i',
  },
};

/** Descripción de una producción para la memoria: su página del dossier o, si no la tiene, su texto de las cartas. */
function descripcion(e: Espectaculo, idioma: 'es' | 'ca'): string[] {
  const d = (idioma === 'ca' && e.dossierCa) || e.dossier;
  const titulo = d?.titulo || e.nombre;
  const partes = [`### ${titulo}`];
  if (d?.subtitulo) partes.push(d.subtitulo);
  if (d?.equipo) partes.push(d.equipo);
  const texto = d?.descripcion || (idioma === 'ca' ? e.textoCartaCa || e.textoCarta : e.textoCarta) || e.formato;
  if (texto) partes.push(texto);
  if (d?.fichaTecnica || e.requisitos) partes.push(`${idioma === 'ca' ? 'Fitxa tècnica' : 'Ficha técnica'}: ${d?.fichaTecnica || e.requisitos}`);
  const disponible = d?.disponibilidad || e.disponibilidad;
  if (disponible) partes.push(`${idioma === 'ca' ? 'Disponibilitat' : 'Disponibilidad'}: ${disponible}`);
  return partes;
}

export function prepararSolicitud(
  c: Convocatoria,
  accion: Pick<Accion, 'cuanto' | 'plazo' | 'presentacion'>,
  extra: { sede: string | null; documentacion: string[]; criterios?: string[] },
  producciones: Espectaculo[],
  a: AjustesCrm,
  hoy = new Date(),
  idioma = idiomaSolicitud(c),
): Solicitud {
  const t = T[idioma];
  const org = a.organizacion || 'ArsVia – Music Projects';
  const coste = producciones.reduce((s, e) => s + (e.precioMin ?? 0), 0);
  const { importeMaximo, porcentajeMaximo } = accion.cuanto;
  const importe = coste ? cubreDe(coste, importeMaximo, porcentajeMaximo) : null;
  const nombres = producciones.map((e) => `«${e.nombre}»`);
  const proyecto = producciones.length === 1 ? producciones[0]!.nombre : idioma === 'ca' ? `Temporada de concerts ${org}` : `Temporada de conciertos ${org}`;
  const firma = (a.firma || [a.remitente, a.cargo, org, a.telefono, a.email].filter(Boolean).join('\n')).trim();

  const carta = [
    `Sitges, ${fecha(hoy, idioma)}`,
    `${t.a}\n${c.organo}`,
    `${t.asunto} — ${c.titulo} (BDNS ${c.codigoBdns})`,
    t.saludo,
    t.entidad(org),
    t.pedimos(c.titulo, proyecto, producciones.length > 1 ? lista(nombres, t.y) : null),
    t.presupuesto(euros(coste), importe != null ? euros(importe) : null, importeMaximo != null ? euros(importeMaximo) : null),
    t.adjuntos,
    t.disposicion,
    `${t.despedida}\n\n${firma}`,
  ].join('\n\n');

  const ca = idioma === 'ca';
  // Como las memorias de Joan: datos generales, objetivos y justificación, actividades por capítulos, presupuesto por
  // capítulos, adecuación a las bases y un apartado por criterio de valoración (títulos en mayúsculas).
  const L = (es: string, cat: string) => (ca ? cat : es);
  const porCapitulo = producciones.map((e) => ({ e, precio: e.precioMin ?? 0, pide: importe != null && coste ? Math.round((importe * (e.precioMin ?? 0)) / coste) : null }));
  const pct = importe != null && coste ? Math.round((importe / coste) * 1000) / 10 : null;
  const memoria = [
    `# ${L('Memoria del proyecto', 'Memòria del projecte')}: ${proyecto}`,
    `## 1. ${L('Datos generales', 'Dades generals')}`,
    [
      `- ${L('Entidad solicitante', 'Entitat sol·licitant')}: ${org} (${L('asociación sin ánimo de lucro', 'associació sense ànim de lucre')}) · NIF: [NIF]`,
      `- ${L('Domicilio', 'Domicili')}: [${L('dirección', 'adreça')}], 08870 Sitges (Barcelona)`,
      `- ${L('Representante legal', 'Representant legal')}: [${L('nombre y cargo', 'nom i càrrec')}]`,
      `- ${L('Convocatoria', 'Convocatòria')}: ${c.titulo} (BDNS ${c.codigoBdns})`,
      `- ${L('Periodo de ejecución', "Període d'execució")}: [${L('inicio – fin', 'inici – fi')}]`,
      `- ${L('Ámbito territorial', 'Àmbit territorial')}: [${L('municipios y comunidades', 'municipis i comunitats')}]`,
      `- ${L('Contacto', 'Contacte')}: ${[a.remitente, a.email, a.telefono].filter(Boolean).join(' · ') || '[contacto]'}`,
    ].join('\n'),
    `## 2. ${L('Objetivos y justificación', 'Objectius i justificació')}`,
    L(
      '[Explicad en un párrafo por qué el proyecto encaja con la finalidad de la convocatoria y qué aporta: qué se programa, para qué públicos y dónde.]',
      '[Expliqueu en un paràgraf per què el projecte encaixa amb la finalitat de la convocatòria i què aporta: què es programa, per a quins públics i on.]',
    ),
    `${L('Objetivos específicos', 'Objectius específics')}:`,
    [
      `- ${L('Acercar la música clásica, la ópera y el jazz a públicos diversos y a nuevos territorios.', 'Apropar la música clàssica, l’òpera i el jazz a públics diversos i a nous territoris.')}`,
      `- ${L('[Objetivo propio de esta convocatoria]', '[Objectiu propi d’aquesta convocatòria]')}`,
      `- ${L('[Objetivo propio de esta convocatoria]', '[Objectiu propi d’aquesta convocatòria]')}`,
    ].join('\n'),
    `## 3. ${L('Actividades previstas', 'Activitats previstes')}`,
    ...porCapitulo.flatMap(({ e }, n) => [
      `### ${L('Capítulo', 'Capítol')} ${n + 1} – ${e.nombre}`,
      [`- ${L('Fecha', 'Data')}: [${L('fecha', 'data')}]`, `- ${L('Lugar', 'Lloc')}: [${L('sala y municipio', 'sala i municipi')}]`, `- ${L('Público previsto', 'Públic previst')}: [${L('aforo', 'aforament')}]`].join('\n'),
      ...descripcion(e, idioma).slice(1),
    ]),
    `## 4. ${L('Presupuesto resumido por capítulos', 'Pressupost resumit per capítols')}`,
    [
      ...porCapitulo.map(
        ({ e, precio, pide }, n) =>
          `- ${n + 1}. ${e.nombre}: ${euros(precio)}${pide != null ? ` · ${L('se solicita', 'se sol·licita')} ${euros(pide)}${pct != null ? ` (${pct} %)` : ''}` : ''}`,
      ),
      `- TOTAL: ${euros(coste)}${importe != null ? ` · ${L('se solicita', 'se sol·licita')} ${euros(importe)}` : ''}`,
    ].join('\n'),
    `## 5. ${L('Adecuación a las bases', 'Adequació a les bases')}`,
    [
      `- ${L('Entidad beneficiaria', 'Entitat beneficiària')}: ${L('asociación sin ánimo de lucro con domicilio en Sitges (Barcelona)', 'associació sense ànim de lucre amb domicili a Sitges (Barcelona)')} [${L('comprobad el artículo de beneficiarios', "comproveu l'article de beneficiaris")}]`,
      `- ${L('Importe', 'Import')}: ${
        importeMaximo != null ? L(`dentro del máximo de ${euros(importeMaximo)} que fijan las bases`, `dins del màxim de ${euros(importeMaximo)} que fixen les bases`) : L('[límite de las bases]', '[límit de les bases]')
      }`,
      `- ${L('Porcentaje solicitado', 'Percentatge sol·licitat')}: ${pct != null ? `${pct} %` : '[%]'}${porcentajeMaximo != null ? L(` (máximo ${porcentajeMaximo} %)`, ` (màxim ${porcentajeMaximo} %)`) : ''}`,
      `- ${L('Impacto social y accesibilidad', 'Impacte social i accessibilitat')}: [${L('entradas reducidas o sociales, actividades de mediación, subtítulos…', 'entrades reduïdes o socials, activitats de mediació, subtítols…')}]`,
      `- ${L('Difusión', 'Difusió')}: [${L('prensa, radio y televisión, redes, programas de mano…', 'premsa, ràdio i televisió, xarxes, programes de mà…')}]`,
    ].join('\n'),
    ...(extra.criterios?.length
      ? [
          `## 6. ${L('Criterios de valoración', 'Criteris de valoració')}`,
          ...extra.criterios.flatMap((x) => [`### ${x.toUpperCase()}`, L('[Cómo responde el proyecto a este criterio, con datos concretos]', '[Com hi respon el projecte, amb dades concretes]')]),
        ]
      : []),
  ].join('\n\n');

  const filas = producciones.map((e) => `- ${e.nombre}: ${euros(e.precioMin ?? 0)}`);
  const presupuesto = [
    `# ${ca ? 'Pressupost' : 'Presupuesto'}: ${proyecto}`,
    `## ${ca ? 'Despeses' : 'Gastos'}`,
    ...filas,
    `${ca ? 'Total despeses' : 'Total gastos'}: ${euros(coste)}`,
    `## ${ca ? 'Ingressos' : 'Ingresos'}`,
    `- ${ca ? 'Subvenció sol·licitada' : 'Subvención solicitada'}: ${importe != null ? euros(importe) : ca ? '[import]' : '[importe]'}`,
    `- ${ca ? 'Altres ingressos (taquilla, contractació, aportació pròpia, altres ajuts)' : 'Otros ingresos (taquilla, contratación, aportación propia, otras ayudas)'}: ${importe != null ? euros(coste - importe) : '[importe]'}`,
    `${ca ? 'Total ingressos' : 'Total ingresos'}: ${euros(coste)}`,
    importeMaximo != null || porcentajeMaximo != null
      ? `${ca ? 'Límits de les bases' : 'Límites de las bases'}: ${[importeMaximo != null ? `${ca ? 'fins a' : 'hasta'} ${euros(importeMaximo)}` : '', porcentajeMaximo != null ? `${porcentajeMaximo} %` : ''].filter(Boolean).join(' · ')}`
      : ca
        ? "Les bases no diuen clarament l'import màxim ni el percentatge: reviseu-ho."
        : 'Las bases no dicen claramente el importe máximo ni el porcentaje: revisadlo.',
  ].join('\n\n');

  const donde = extra.sede || accion.presentacion.url || c.urlDetalle;
  const presentacion = [
    `# ${ca ? 'Com presentar-la' : 'Cómo presentarla'}`,
    `${ca ? 'Termini' : 'Plazo'}: ${accion.plazo.texto}`,
    `${ca ? 'On' : 'Dónde'}: ${accion.presentacion.lugar ?? (ca ? 'Seu electrònica de l’organisme convocant' : 'Sede electrónica del organismo convocante')}${donde ? ` — ${donde}` : ''}`,
    `${ca ? 'Bases' : 'Bases'}: ${c.urlBases ?? c.urlDetalle}`,
    `## ${ca ? 'Documentació' : 'Documentación'}`,
    ...(extra.documentacion.length
      ? extra.documentacion.map((x) => `- ${x}`)
      : [ca ? '- [Consulteu a les bases la documentació que cal aportar]' : '- [Consultad en las bases la documentación que hay que aportar]']),
    ca
      ? 'Normalment es presenta per la seu electrònica amb el certificat digital de l’entitat o del representant legal.'
      : 'Normalmente se presenta por la sede electrónica con el certificado digital de la entidad o del representante legal.',
  ].join('\n\n');

  return { idioma, importe, coste, carta, memoria, presupuesto, presentacion };
}
