import { describe, expect, it } from 'vitest';
import { basesParaIa, costeIa, leerConIa, MAX_CARACTERES_IA, MODELO_IA } from '../src/crm/ia.js';
import { AJUSTES_POR_DEFECTO, type Espectaculo } from '../src/crm/tipos.js';
import type { Convocatoria } from '../src/tipos.js';

const resultado = {
  veredicto: 'si', motivo: 'Admite asociaciones.', requisitosClave: ['Domicilio en Cataluña'], importeMaximo: 30000, porcentajeMaximo: 70, plazo: 'Hasta el 30 de abril',
  presentacion: 'Sede electrónica', documentacion: ['Memoria'], criterios: [{ criterio: 'Calidad', puntos: 40 }], memoria: '# Memoria', carta: 'Sitges…', avisos: [],
};
const conv = { titulo: 'Ayudas a la música', codigoBdns: '1', organo: 'ICEC' } as Convocatoria;
const prod = { id: 'a', nombre: 'Réquiem', tipo: 'sinfonico_coral', precioMin: 20000, formato: '', requisitos: '', disponibilidad: '' } as unknown as Espectaculo;

describe('fase 2: lectura de las bases con IA', () => {
  it('pide Claude Haiku 5.5 con salida estructurada, y calcula lo que ha costado', async () => {
    let pedido: Record<string, unknown> = {};
    const cliente = {
      messages: {
        parse: async (p: Record<string, unknown>) => {
          pedido = p;
          return { stop_reason: 'end_turn', parsed_output: resultado, usage: { input_tokens: 50_000, output_tokens: 4_000, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 } };
        },
      },
    } as never;
    const l = await leerConIa({ convocatoria: conv, extracto: 'Extracto', bases: 'Bases', producciones: [prod], ajustes: AJUSTES_POR_DEFECTO, idioma: 'ca', solicitante: 'ArsVia' }, cliente, new Date('2027-01-10'));
    expect(pedido.model).toBe(MODELO_IA);
    expect(String(pedido.system)).toContain('catalán');
    expect((pedido.output_config as { format: unknown }).format).toBeTruthy();
    expect(l.resultado.importeMaximo).toBe(30000);
    expect(l.uso.coste).toBeCloseTo((50_000 * 0.1 + 4_000 * 0.5) / 1_000_000, 8);
    expect(l.recortada).toBe(false);
  });
  it('rechazo o respuesta cortada: error claro', async () => {
    const con = (stop_reason: string) => ({ messages: { parse: async () => ({ stop_reason, parsed_output: null, usage: { input_tokens: 1, output_tokens: 1 } }) } }) as never;
    const datos = { convocatoria: conv, extracto: '', bases: '', producciones: [prod], ajustes: AJUSTES_POR_DEFECTO, idioma: 'es' as const, solicitante: 'ArsVia' };
    await expect(leerConIa(datos, con('refusal'))).rejects.toThrow(/no ha querido/);
    await expect(leerConIa(datos, con('max_tokens'))).rejects.toThrow(/incompleta/);
  });
  it('bases muy largas: se leen hasta el máximo y se avisa; por encima de 100.000 tokens, precio de entrada larga', () => {
    expect(basesParaIa('x'.repeat(MAX_CARACTERES_IA + 10))).toMatchObject({ recortada: true });
    expect(costeIa(200_000, 1_000)).toBeCloseTo((200_000 * 0.5 + 1_000 * 2.5) / 1_000_000, 8);
  });
});

describe('lectura automática', () => {
  it('sin la clave de la API no hace nada (ni gasta)', async () => {
    const { leerSiguienteConIa } = await import('../src/rutasCrm.js');
    const antes = process.env.ANTHROPIC_API_KEY;
    delete process.env.ANTHROPIC_API_KEY;
    expect(await leerSiguienteConIa({} as never, {} as never, 'u')).toEqual([]);
    if (antes) process.env.ANTHROPIC_API_KEY = antes;
  });
});

describe('ediciones anteriores y veredicto de la IA', () => {
  it('a la IA se le dice si es la edición anterior (para preparar la próxima) y no se descarta por fechas pasadas', async () => {
    let usuario = '';
    const cliente = {
      messages: {
        parse: async (p: { messages: { content: string }[] }) => {
          usuario = p.messages[0]!.content;
          return { stop_reason: 'end_turn', parsed_output: resultado, usage: { input_tokens: 10, output_tokens: 10 } };
        },
      },
    } as never;
    await leerConIa({ convocatoria: conv, extracto: '', bases: '', producciones: [prod], ajustes: AJUSTES_POR_DEFECTO, idioma: 'es', solicitante: 'ArsVia', estado: { abierta: false, proxima: '2027-03' } }, cliente);
    expect(usuario).toContain('EDICIÓN ANTERIOR');
    expect(usuario).toContain('2027-03');
    expect(usuario).toContain('No la descartes porque el plazo');
  });
  it('si la IA dice que no, manda: pasa a descartada con su motivo y sin fechas', async () => {
    const { conVeredictoIa } = await import('../src/rutasCrm.js');
    const v = { analisis: { veredicto: 'quiza', descarte: null, aFavor: [], dudas: [], producciones: [] }, fechas: [{ fecha: '2027-03-01' }] } as unknown as Parameters<typeof conVeredictoIa>[0];
    const r = conVeredictoIa(v, { veredicto: 'no', motivo: 'Exige sede en Zaragoza.', creado: new Date('2026-12-18') });
    expect(r.analisis.veredicto).toBe('no');
    expect(r.analisis.descarte).toContain('Exige sede en Zaragoza.');
    expect(r.fechas).toEqual([]);
    expect(conVeredictoIa(v, undefined).ia).toBeNull();
  });
});
