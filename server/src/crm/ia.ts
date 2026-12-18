// Fase 2: la IA lee las bases completas de una convocatoria y redacta la solicitud adaptada (memoria y carta), con
// el análisis de si sirve y los datos clave (importe, porcentaje, plazos, documentación, criterios). Solo se usa
// cuando alguien pulsa el botón, con la clave de la API de Claude que está en Vercel (ANTHROPIC_API_KEY); cada
// lectura se guarda para no pagarla dos veces y enseña lo que ha costado.
import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { z } from 'zod';
import type { Convocatoria } from '../tipos.js';
import type { AjustesCrm, Espectaculo } from './tipos.js';

/** El modelo que se usa (lo eligió el usuario: Claude Haiku 5.5, el más barato). */
export const MODELO_IA = 'claude-haiku-5-5';
/** Precios por millón de tokens de Claude Haiku 5.5 (hasta 100.000 tokens de entrada; por encima, más caros). */
const PRECIO = { entrada: 0.1, salida: 0.5, entradaLarga: 0.5, salidaLarga: 2.5, umbral: 100_000 };
/** Hasta aquí se leen las bases (unos 90.000 tokens): por encima se avisa de que solo se ha leído el principio. */
export const MAX_CARACTERES_IA = 340_000;

export const iaConectada = (env = process.env) => !!env.ANTHROPIC_API_KEY;

/** Tope de gasto en IA al mes, en dólares (IA_TOPE_MENSUAL_USD en Vercel; por defecto 1 $). */
export const topeIaMensual = (env = process.env) => {
  const n = Number(env.IA_TOPE_MENSUAL_USD);
  return Number.isFinite(n) && n > 0 ? n : 1;
};

const esquema = z.object({
  veredicto: z.enum(['si', 'quiza', 'no']).describe('Si la entidad solicitante puede pedirla y le conviene, según las bases.'),
  motivo: z.string().describe('Dos o tres frases: por qué sí, por qué no o qué hay que comprobar.'),
  requisitosClave: z.array(z.string()).describe('Los requisitos de las bases que más importan para esta entidad (máximo 8), breves.'),
  importeMaximo: z.number().nullable().describe('Importe máximo por solicitud en euros, si las bases lo dicen; si no, null.'),
  porcentajeMaximo: z.number().nullable().describe('Porcentaje máximo del presupuesto que se financia, si lo dicen; si no, null.'),
  plazo: z.string().describe('El plazo de presentación tal como lo dicen las bases.'),
  presentacion: z.string().describe('Dónde y cómo se presenta (sede electrónica, certificado digital...).'),
  documentacion: z.array(z.string()).describe('Documentos que hay que presentar con la solicitud.'),
  criterios: z.array(z.object({ criterio: z.string(), puntos: z.number().nullable() })).describe('Criterios de valoración con sus puntos máximos.'),
  memoria: z
    .string()
    .describe(
      'Si el veredicto es «no», cadena vacía. Si no, la memoria del proyecto, lista para revisar. Formato: «# » título, «## » apartados, «### » subapartados en MAYÚSCULAS, «- » viñetas, párrafos separados por una línea en blanco. Lo que no se sabe, entre [corchetes].',
    ),
  carta: z.string().describe('Si el veredicto es «no», cadena vacía. Si no, la carta de presentación de la solicitud, con el mismo formato, firmada con la firma que se da.'),
  avisos: z.array(z.string()).describe('Lo que la entidad debe saber antes de presentarla (incompatibilidades, requisitos que quizá no cumple, documentos difíciles...).'),
});
export type ResultadoIa = z.infer<typeof esquema>;

export interface LecturaIa {
  resultado: ResultadoIa;
  uso: { entrada: number; salida: number; coste: number };
  modelo: string;
  /** Las bases eran más largas de lo que se lee: se avisa. */
  recortada: boolean;
  generada: string;
}

/** Cómo escribe Joan sus memorias (sacado de las que ha presentado, sin copiar su contenido). */
const ESTILO = `Estilo de las memorias de la entidad (respétalo):
- Estructura: 1. Datos generales (lista: entidad, NIF, convocatoria, periodo de ejecución, ámbito territorial); 2. Objetivos y justificación (un párrafo y «Objetivos específicos» en viñetas); 3. Actividades previstas, por capítulos («### Capítulo N – título»: fecha, lugar, público previsto y contenido); 4. Presupuesto resumido por capítulos con el porcentaje y el importe que se solicita en cada uno; 5. Adecuación a las bases (modalidad, entidad beneficiaria, periodo, impacto social y accesibilidad, perspectiva de género, sostenibilidad, difusión, importe y porcentaje dentro de los límites); y, si las bases tienen criterios de valoración, un apartado por criterio, con el título del criterio en MAYÚSCULAS, respondiendo con hechos concretos.
- Tono: profesional, concreto y sobrio. Frases cortas. Nada de adjetivos vacíos ni promesas: lo que no está confirmado se dice como previsión («pendiente de confirmación», «se prevé»).
- Usa los nombres reales de las producciones, sus intérpretes y directores tal como vienen en las fichas. Nunca inventes fechas, lugares, cifras de público, nombres ni acuerdos: si hacen falta y no se saben, déjalos entre [corchetes].`;

/** El texto de las bases para el modelo, recortado si pasa del máximo. */
export function basesParaIa(texto: string): { texto: string; recortada: boolean } {
  return texto.length > MAX_CARACTERES_IA ? { texto: texto.slice(0, MAX_CARACTERES_IA), recortada: true } : { texto, recortada: false };
}

/** Lo que cuesta una lectura (en dólares), según los tokens que ha usado. */
export function costeIa(entrada: number, salida: number): number {
  const largo = entrada > PRECIO.umbral;
  return (entrada * (largo ? PRECIO.entradaLarga : PRECIO.entrada) + salida * (largo ? PRECIO.salidaLarga : PRECIO.salida)) / 1_000_000;
}

function fichaProduccion(e: Espectaculo, idioma: 'es' | 'ca'): string {
  const d = (idioma === 'ca' && e.dossierCa) || e.dossier;
  return [
    `## ${d?.titulo || e.nombre} (caché de referencia: ${e.precioMin != null ? `${e.precioMin} €` : 'no consta'})`,
    d?.subtitulo,
    d?.equipo,
    d?.descripcion || e.textoCarta || e.formato,
    d?.fichaTecnica || e.requisitos ? `Ficha técnica: ${d?.fichaTecnica || e.requisitos}` : null,
    d?.disponibilidad || e.disponibilidad ? `Disponibilidad: ${d?.disponibilidad || e.disponibilidad}` : null,
  ]
    .filter(Boolean)
    .join('\n');
}

export async function leerConIa(
  datos: {
    convocatoria: Convocatoria;
    extracto: string;
    bases: string;
    producciones: Espectaculo[];
    ajustes: AjustesCrm;
    idioma: 'es' | 'ca';
    solicitante: string;
    /** Abierta (o a punto de abrir) o una edición anterior que se usa para preparar la próxima (aaaa-mm prevista). */
    estado?: { abierta: boolean; proxima?: string | null };
  },
  cliente: Pick<Anthropic, 'messages'> = new Anthropic(),
  ahora = new Date(),
): Promise<LecturaIa> {
  const { convocatoria: c, idioma } = datos;
  const bases = basesParaIa(datos.bases);
  const firma = (datos.ajustes.firma || [datos.ajustes.remitente, datos.ajustes.cargo, datos.ajustes.organizacion].filter(Boolean).join('\n')).trim();
  const sistema = `Ayudas a una entidad cultural a pedir subvenciones públicas españolas. Lees las bases de una convocatoria, dices si la entidad puede pedirla y redactas la solicitud para que la revise y la presente. Escribe en ${idioma === 'ca' ? 'catalán' : 'castellano'}.

${ESTILO}

No copies datos personales que aparezcan en las bases (nombres de quien firma la resolución, DNI, teléfonos o correos de personas). La firma de la carta sí: es la de la entidad solicitante, la que se da en «FIRMA DE LA CARTA»; cópiala tal cual, con su nombre.`;
  const estado =
    datos.estado && !datos.estado.abierta
      ? `EDICIÓN ANTERIOR: esta convocatoria ya cerró. Se repite cada año${datos.estado.proxima ? ` y la próxima edición se espera hacia ${datos.estado.proxima}` : ''}. Juzga si la entidad podría pedir la PRÓXIMA edición suponiendo unas bases parecidas: quién puede pedirla, sede o domicilio, objeto, estilo e importes. No la descartes porque el plazo o el periodo de ejecución de esta edición ya hayan pasado, ni porque las producciones estén disponibles en años posteriores: la próxima edición será de un año posterior. Redacta la memoria para la próxima edición, con las fechas entre [corchetes]. En los avisos, di que hay que comprobar las bases nuevas cuando se publiquen.`
      : 'CONVOCATORIA ABIERTA O A PUNTO DE ABRIR: juzga si la entidad puede pedirla ahora.';
  const usuario = `ENTIDAD SOLICITANTE
${datos.solicitante}

CONVOCATORIA
${c.titulo} (BDNS ${c.codigoBdns})
Organismo: ${c.organo}

ESTADO
${estado}

EXTRACTO PUBLICADO
${datos.extracto || '(no hay extracto)'}

BASES Y DOCUMENTOS${bases.recortada ? ' (solo el principio: son muy largas)' : ''}
${bases.texto || '(no hay texto de las bases: trabaja con el extracto y dilo en los avisos)'}

PRODUCCIONES QUE SE PRESENTAN
${datos.producciones.map((e) => fichaProduccion(e, idioma)).join('\n\n')}

FIRMA DE LA CARTA
${firma || '[firma]'}

Fecha de hoy: ${ahora.toISOString().slice(0, 10)}. Lugar de la carta: Sitges.`;
  const r = await cliente.messages.parse({
    model: MODELO_IA,
    max_tokens: 16000,
    system: sistema,
    messages: [{ role: 'user', content: usuario }],
    output_config: { format: zodOutputFormat(esquema) },
  });
  if (r.stop_reason === 'refusal') throw new Error('La IA no ha querido redactar esta solicitud');
  if (r.stop_reason === 'max_tokens' || !r.parsed_output) throw new Error('La respuesta de la IA ha salido incompleta: vuelve a intentarlo');
  const entrada = r.usage.input_tokens + (r.usage.cache_read_input_tokens ?? 0) + (r.usage.cache_creation_input_tokens ?? 0);
  return {
    resultado: r.parsed_output,
    uso: { entrada, salida: r.usage.output_tokens, coste: costeIa(entrada, r.usage.output_tokens) },
    modelo: MODELO_IA,
    recortada: bases.recortada,
    generada: ahora.toISOString(),
  };
}
