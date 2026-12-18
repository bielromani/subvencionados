import { describe, expect, it } from 'vitest';
import { analizarAyuda, cubreDe } from '../src/crm/ayudasEntidad.js';
import { prepararSolicitud } from '../src/crm/solicitud.js';
import { AJUSTES_POR_DEFECTO, type Espectaculo } from '../src/crm/tipos.js';
import type { Convocatoria } from '../src/tipos.js';

const conv = (o: Partial<Convocatoria> & { benef?: Partial<Convocatoria['clasificacion']['beneficiarios']> } = {}): Convocatoria =>
  ({
    id: 'c1', codigoBdns: '123', tipo: 'concurrencia', titulo: 'Ayudas a proyectos musicales 2026', organo: 'Generalitat de Catalunya', organoNiveles: [],
    administracion: 'autonomica', ambitoNacional: false, ccaa: ['Cataluña'], provincias: [], urlBases: 'https://bases', urlDetalle: 'https://bdns', anuncios: [],
    ...o,
    clasificacion: {
      musical: true, destino: 'grupos', descarte: null, culturaGeneral: false, estilosExplicitos: [], estilosCompatibles: ['jazz', 'clasica', 'opera'], generica: true, otrosGeneros: [], lineas: [],
      beneficiarios: { empresas: true, sinAnimoLucro: true, entidadesLocales: false, personasFisicas: false, ...o.benef }, encajePromotor: 'directo', evidencias: [],
      ...o.clasificacion,
    },
  }) as unknown as Convocatoria;
const accion = (importeMaximo: number | null = 10000, porcentajeMaximo: number | null = 50) =>
  ({ cuanto: { importeMaximo, porcentajeMaximo, presupuesto: null, concedido: null }, plazo: { estado: 'abierta', texto: 'Abierta hasta el 30 de enero.', dias: 40, urgente: false }, presentacion: { lugar: 'Sede electrónica', url: 'https://sede' } }) as never;
const sin = { beneficiarios: '', objeto: '' };
const e = (id: string, nombre: string, tipo: Espectaculo['tipo'], precioMin: number) => ({ id, nombre, tipo, precioMin, enCartas: true, formato: '', requisitos: '', disponibilidad: '' }) as unknown as Espectaculo;
const catalogo = [e('req', 'Réquiem', 'sinfonico_coral', 20000), e('trio', 'Trío de jazz', 'jazz', 3000)];

describe('¿nos sirve esta ayuda?', () => {
  it('sí: Cataluña, admite asociaciones, con importe; y lo que cubre de cada producción', () => {
    const r = analizarAyuda(conv(), accion(), sin, catalogo);
    expect(r.veredicto).toBe('si');
    expect(r.producciones).toMatchObject([
      { id: 'req', nombre: 'Réquiem', precio: 20000, cubre: 10000, recomendada: true },
      { id: 'trio', nombre: 'Trío de jazz', precio: 3000, cubre: 1500, recomendada: true },
    ]);
    // Si la convocatoria nombra un estilo, se proponen las de ese estilo.
    const jazz = analizarAyuda(conv({ clasificacion: { estilosExplicitos: ['jazz'] } as never }), accion(), sin, catalogo);
    expect(jazz.producciones.filter((p) => p.recomendada).map((p) => p.id)).toEqual(['trio']);
    // Proyectos en catalán: se avisa.
    expect(analizarAyuda(conv({ titulo: 'Proyectos en lengua catalana u occitana' }), accion(), sin, catalogo).dudas.join()).toMatch(/catalán/);
    expect(cubreDe(20000, null, 80)).toBe(16000);
  });
  it('no: no admite asociaciones, es para comprar material, es un concurso o de otra comunidad con sede obligatoria', () => {
    expect(analizarAyuda(conv({ benef: { sinAnimoLucro: false } }), accion(), sin, catalogo).descarte).toMatch(/asociaciones/);
    expect(analizarAyuda(conv({ titulo: 'Subvenciones para la adquisición de instrumentos musicales' }), accion(), sin, catalogo).veredicto).toBe('no');
    expect(analizarAyuda(conv({ titulo: 'XIV Concurso internacional de piano' }), accion(), sin, catalogo).veredicto).toBe('no');
    expect(analizarAyuda(conv({ ccaa: ['Aragón'] }), accion(), { beneficiarios: 'Asociaciones con domicilio social en Aragón', objeto: '' }, catalogo).descarte).toMatch(/sede/);
  });
  it('quizá: de otra comunidad sin exigir sede (se puede pedir), o de un ayuntamiento aunque la BDNS diga toda España', () => {
    const otra = analizarAyuda(conv({ ccaa: ['Aragón'] }), accion(), sin, catalogo);
    expect(otra.veredicto).toBe('quiza');
    expect(otra.dudas.join()).toMatch(/no consta que exija tener la sede/);
    const local = analizarAyuda(conv({ administracion: 'local', organo: 'Ayuntamiento de Zaragoza', ambitoNacional: true }), accion(), sin, catalogo);
    expect(local.veredicto).toBe('quiza');
    // La de su propio municipio, sí.
    expect(analizarAyuda(conv({ administracion: 'local', organo: 'Ajuntament de Sitges' }), accion(), sin, catalogo).veredicto).toBe('si');
  });
  it('si la BDNS no la marca para asociaciones pero el extracto las nombra, se mira (no se descarta)', () => {
    const r = analizarAyuda(conv({ benef: { sinAnimoLucro: false } }), accion(), { beneficiarios: 'Podrán ser beneficiarias las asociaciones culturales', objeto: '' }, catalogo);
    expect(r.veredicto).toBe('quiza');
  });
});

describe('carpeta de la solicitud', () => {
  it('carta, memoria, presupuesto y presentación, en catalán si la convoca la Generalitat; lo que no se sabe, entre corchetes', () => {
    const s = prepararSolicitud(conv(), accion(), { sede: null, documentacion: ['Memoria del proyecto'], criterios: ['Calidad artística (hasta 40 puntos)'] }, catalogo, { ...AJUSTES_POR_DEFECTO, organizacion: 'ArsVia – Music Projects', firma: 'Joan Romaní' }, new Date('2026-12-18'));
    expect(s.idioma).toBe('ca');
    expect(s.coste).toBe(23000);
    expect(s.importe).toBe(10000);
    expect(s.carta).toContain('Sitges, 18 de desembre del 2026');
    expect(s.carta).toContain('«Réquiem» i «Trío de jazz»');
    expect(s.carta).toContain('sol·licitem un ajut de 10.000 €');
    expect(s.memoria).toContain('NIF: [NIF]');
    expect(s.memoria).toContain('Capítol 1 – Réquiem');
    expect(s.memoria).toContain('se sol·licita 10.000 €');
    expect(s.memoria).toContain('### CALIDAD ARTÍSTICA (HASTA 40 PUNTOS)');
    expect(s.presupuesto).toContain('Total despeses: 23.000 €');
    expect(s.presentacion).toContain('- Memoria del proyecto');
    expect(prepararSolicitud(conv({ ccaa: ['Aragón'] }), accion(null, null), { sede: null, documentacion: [] }, catalogo, AJUSTES_POR_DEFECTO).carta).toContain('[importe]');
  });
});

describe('calendario y avisos de solicitudes', async () => {
  const { fechasDe, avisosDeHoy } = await import('../src/crm/ayudasEntidad.js');
  const { emailSolicitudes } = await import('../src/crm/avisoSolicitudes.js');
  const ayuda = { id: 'bdns-1', titulo: 'Ayudas a la música', organo: 'ICEC', veredicto: 'si' as const };
  const hoy = new Date('2027-01-15T08:00:00Z');
  it('preparar un mes antes de que abra (o de la edición prevista); solo de hoy en adelante', () => {
    const fs = fechasDe(ayuda, [{ tipo: 'prevista', fecha: '2027-03' }, { tipo: 'cierra', fecha: '2027-01-10' }], hoy);
    expect(fs.map((f) => [f.tipo, f.fecha, f.estimada])).toEqual([
      ['preparar', '2027-01-30', true],
      ['prevista', '2027-03-01', true],
    ]);
    // Si ya tocaba empezar, sale hoy y no se vuelve a avisar.
    const ya = fechasDe(ayuda, [{ tipo: 'abre', fecha: '2027-02-01' }], hoy);
    expect(ya[0]).toMatchObject({ tipo: 'preparar', fecha: '2027-01-15', yaTocaba: true });
    expect(avisosDeHoy(ya, hoy)).toEqual([]);
  });
  it('avisa el día de empezar, el de abrir y 7 y 1 días antes del cierre, por correo', () => {
    const fs = fechasDe(ayuda, [{ tipo: 'abre', fecha: '2027-02-14' }, { tipo: 'cierra', fecha: '2027-01-22' }], hoy);
    expect(avisosDeHoy(fs, hoy).map((f) => f.tipo)).toEqual(['preparar', 'cierra']);
    const e = emailSolicitudes(avisosDeHoy(fs, hoy), 'https://x', hoy)!;
    expect(e.texto).toContain('empezar a preparar');
    expect(e.texto).toContain('se cierra en 7 días');
    expect(e.html).toContain('https://x/#/convocatoria/bdns-1');
    expect(emailSolicitudes([], 'https://x', hoy)).toBeNull();
  });
});

describe('página de Ayudas: fuera lo que no puede pedir ArsVia', async () => {
  const { descarteEntidad } = await import('../src/sirveEntidad.js');
  it('un concurso de piano para personas físicas se descarta, con el motivo; lo de quien programa no', () => {
    expect(descarteEntidad(conv({ id: 'jaen', titulo: 'Bases de la 68.ª edición del concurso de piano Premio Jaén', benef: { sinAnimoLucro: false, empresas: false, personasFisicas: true }, actualizada: 'x' } as never))).toMatch(/asociaciones/);
    expect(descarteEntidad(conv({ id: 'ok', actualizada: 'x' } as never))).toBeNull();
    expect(descarteEntidad(conv({ id: 'prog', clasificacion: { destino: 'programadores' } as never, actualizada: 'x' } as never))).toBeNull();
  });
});
