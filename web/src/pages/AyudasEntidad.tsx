// Ayudas para pedir: las subvenciones que podría pedir la entidad, con el análisis automático («sí», «quizá» o «no»
// con el motivo), las producciones que se proponen y la carpeta de la solicitud preparada para revisar (también desde
// la ficha de cada convocatoria).
import { useEffect, useState } from 'react';
import { Suscribir } from '../components/Suscribir';
import { type AyudaEntidad, crm, type FechaSolicitud, type LecturaIa, type Solicitud } from '../crm';
import { enlace } from '../ruta';
import { useCuenta } from '../sincronizar';

type Filtro = 'abiertas' | 'proximas' | 'calendario' | 'descartadas';
const euros = (n: number) => `${Math.round(n).toLocaleString('es-ES')} €`;
const VEREDICTO = { si: ['Sí', 'tono-verde'], quiza: ['Quizá', 'tono-ambar'], no: ['No', 'tono-gris'] } as const;
const abierta = (a: AyudaEntidad) => a.plazo.estado === 'abierta' || a.plazo.estado === 'proxima';
const mes = (aaaamm: string) => new Date(`${aaaamm}-01T00:00:00Z`).toLocaleDateString('es-ES', { month: 'long', year: 'numeric', timeZone: 'UTC' });

/** El texto sin las marcas de formato (para copiarlo y pegarlo en un formulario). */
const sinMarcas = (t: string) => t.replace(/^#{1,3}\s+/gm, '').replace(/^- /gm, '• ');

/** El texto de la solicitud con su formato: títulos («# », «## », «### »), viñetas («- ») y párrafos. */
function ConFormato({ texto }: { texto: string }) {
  const bloques = texto.split(/\n\s*\n/).filter((b) => b.trim());
  return (
    <div className="texto-solicitud">
      {bloques.map((b, i) => {
        if (/^# /.test(b)) return <h3 key={i}>{b.slice(2)}</h3>;
        if (/^## /.test(b)) return <h4 key={i}>{b.slice(3)}</h4>;
        if (/^### /.test(b)) return <h5 key={i}>{b.slice(4)}</h5>;
        const lineas = b.split('\n');
        if (lineas.every((l) => /^-\s/.test(l) || /^\s{2}/.test(l)))
          return (
            <ul key={i}>
              {lineas
                .filter((l) => /^-\s/.test(l))
                .map((l, j) => (
                  <li key={j}>{l.slice(2)}</li>
                ))}
            </ul>
          );
        return (
          <p key={i}>
            {lineas.map((l, j) => (
              <span key={j}>
                {j > 0 && <br />}
                {l}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}

/** Lo mismo en HTML sencillo, para el documento de Word. */
function aHtml(texto: string): string {
  const esc = (t: string) => t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);
  return texto
    .split(/\n\s*\n/)
    .filter((b) => b.trim())
    .map((b) => {
      if (/^# /.test(b)) return `<h1>${esc(b.slice(2))}</h1>`;
      if (/^## /.test(b)) return `<h2>${esc(b.slice(3))}</h2>`;
      if (/^### /.test(b)) return `<h3>${esc(b.slice(4))}</h3>`;
      const lineas = b.split('\n');
      if (lineas.every((l) => /^-\s/.test(l) || /^\s{2}/.test(l))) return `<ul>${lineas.filter((l) => /^-\s/.test(l)).map((l) => `<li>${esc(l.slice(2))}</li>`).join('')}</ul>`;
      return `<p>${lineas.map(esc).join('<br>')}</p>`;
    })
    .join('\n');
}

/** Un texto de la carpeta, con su formato y el botón de copiar. */
function Bloque({ titulo, texto }: { titulo: string; texto: string }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <section className="bloque">
      <div className="bloque-cabecera">
        <h3>{titulo}</h3>
        <button
          type="button"
          className="accion"
          onClick={() =>
            void navigator.clipboard.writeText(sinMarcas(texto)).then(() => {
              setCopiado(true);
              setTimeout(() => setCopiado(false), 1500);
            })
          }
        >
          {copiado ? 'Copiado' : 'Copiar el texto'}
        </button>
      </div>
      <ConFormato texto={texto} />
    </section>
  );
}

/** Descarga un documento de Word con varios textos de la solicitud (cada uno en su página). */
function descargarWord(nombre: string, titulo: string, textos: string[]) {
  const partes = textos.map((t, i) => (i === 0 ? `<h1>${titulo}</h1>` : '') + aHtml(t));
  const html = `<html><head><meta charset="utf-8"><style>body{font-family:Arial,sans-serif;font-size:11pt;line-height:1.4}h1{font-size:16pt}h2{font-size:13pt}h3{font-size:11.5pt}</style></head><body>${partes.join('<br style="page-break-before:always">')}</body></html>`;
  const url = URL.createObjectURL(new Blob(['\ufeff', html], { type: 'application/msword' }));
  const enl = document.createElement('a');
  enl.href = url;
  enl.download = nombre;
  enl.click();
  URL.revokeObjectURL(url);
}

const dolares = (n: number) => `${n.toLocaleString('es-ES', { minimumFractionDigits: 3, maximumFractionDigits: 3 })} $`;

/** Fase 2: la IA lee las bases enteras y redacta la memoria y la carta adaptadas a esta convocatoria. */
function ConIa({ a, elegidas, idioma, idiomaPorDefecto }: { a: AyudaEntidad; elegidas: string[]; idioma: 'es' | 'ca' | undefined; idiomaPorDefecto: boolean }) {
  // Ya preparada (la lectura automática de cada hora) con estas producciones: se abre sola, sin volver a pagar.
  const propuestas = a.analisis.producciones.filter((p) => p.recomendada).map((p) => p.id);
  const yaPreparada = !!a.preparadaIa && propuestas.length === elegidas.length && propuestas.every((p) => elegidas.includes(p));
  const [l, setL] = useState<LecturaIa | null>(null);
  const [leyendo, setLeyendo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    setL(null);
    if (yaPreparada && idiomaPorDefecto) void leer();
  }, [elegidas.join(','), idioma]);
  const leer = async (rehacer = false) => {
    setLeyendo(true);
    setError(null);
    try {
      setL(await crm.leerConIa(a.id, elegidas, idioma, rehacer));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLeyendo(false);
    }
  };
  const r = l?.resultado;
  const [nombre, tono] = r ? VEREDICTO[r.veredicto] : ['', ''];
  return (
    <section className="bloque con-ia">
      <h3>{l ? 'Solicitud redactada con IA (leyendo las bases)' : 'Con IA: leer las bases enteras y redactar la solicitud adaptada'}</h3>
      {!l && <p className="ayuda">
        Claude Haiku 5.5 lee las bases completas, dice si os sirve y escribe la memoria (con un apartado por criterio de valoración) y la carta al estilo de vuestras memorias. Cuesta unos
        céntimos por lectura (se enseña lo que ha costado) y se guarda: volver a abrirla no cuesta nada.
      </p>}
      {!l && (
        <button type="button" className="boton" disabled={leyendo || !elegidas.length} onClick={() => void leer()}>
          {leyendo ? 'Leyendo las bases… (hasta un minuto)' : 'Leer las bases y redactar con IA'}
        </button>
      )}
      {error && <p className="error">{error}</p>}
      {l && r && (
        <>
          <div className="cabecera-ayuda">
            <span className={`sigla ${tono}`}>{nombre}</span>
            <p>{r.motivo}</p>
          </div>
          <p className="ayuda">
            {l.guardada ? 'Lectura guardada' : 'Lectura nueva'} · {new Date(l.generada).toLocaleDateString('es-ES')} · {l.uso.entrada.toLocaleString('es-ES')} tokens leídos y{' '}
            {l.uso.salida.toLocaleString('es-ES')} escritos · coste {dolares(l.uso.coste)}
            {l.recortada && ' · las bases eran muy largas: se ha leído el principio'}
            {l.gastadoMes != null && l.tope != null && ` · este mes: ${dolares(l.gastadoMes)} de ${l.tope} $`}
          </p>
          {r.avisos.length > 0 && (
            <ul className="lista-motivos dudas">
              {r.avisos.map((x) => (
                <li key={x}>! {x}</li>
              ))}
            </ul>
          )}
          <ul className="lista-motivos a-favor">
            <li>Importe máximo: {r.importeMaximo != null ? euros(r.importeMaximo) : 'no consta'}</li>
            <li>Porcentaje máximo: {r.porcentajeMaximo != null ? `${r.porcentajeMaximo} %` : 'no consta'}</li>
            <li>Plazo: {r.plazo}</li>
            <li>Presentación: {r.presentacion}</li>
          </ul>
          {r.requisitosClave.length > 0 && <Bloque titulo="Requisitos clave" texto={r.requisitosClave.map((x) => `- ${x}`).join('\n')} />}
          {r.documentacion.length > 0 && <Bloque titulo="Documentación que hay que presentar" texto={r.documentacion.map((x) => `- ${x}`).join('\n')} />}
          <Bloque titulo="Memoria (redactada con IA)" texto={r.memoria} />
          <Bloque titulo="Carta (redactada con IA)" texto={r.carta} />
          <p>
            <button type="button" className="boton" onClick={() => descargarWord(`solicitud-ia-${a.codigoBdns}.doc`, 'Solicitud', [r.carta, r.memoria])}>
              Descargar en Word
            </button>{' '}
            <button type="button" className="accion" disabled={leyendo} onClick={() => window.confirm('¿Volver a leer las bases? Cuesta otra lectura.') && void leer(true)}>
              {leyendo ? 'Leyendo…' : 'Volver a leer'}
            </button>
          </p>
        </>
      )}
    </section>
  );
}

/** Con `plegado`, el contenido queda dentro de un desplegable; si no, se muestra tal cual. */
function Plegable({ plegado, resumen, children }: { plegado: boolean; resumen: string; children: React.ReactNode }) {
  return plegado ? (
    <details className="borrador-basico">
      <summary>{resumen}</summary>
      {children}
    </details>
  ) : (
    <>{children}</>
  );
}

/** La carpeta: las producciones (las propuestas ya marcadas) y la carta, la memoria, el presupuesto y cómo presentarla. */
function Carpeta({ a }: { a: AyudaEntidad }) {
  const [elegidas, setElegidas] = useState<string[]>(a.analisis.producciones.filter((p) => p.recomendada).map((p) => p.id));
  const [idioma, setIdioma] = useState<'es' | 'ca' | undefined>(undefined);
  const [s, setS] = useState<Solicitud | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ia, setIa] = useState(false);
  useEffect(() => {
    crm.ajustes().then((r) => setIa(!!r.iaConectada), () => setIa(false));
  }, []);
  // Ya preparada con IA: lo primero es esa solicitud; el borrador básico queda plegado debajo.
  const conIa = ia && !!a.preparadaIa;
  useEffect(() => {
    if (!elegidas.length) return setS(null);
    crm.solicitud(a.id, elegidas, idioma).then(
      (r) => (setS(r), setError(null)),
      (e: Error) => setError(e.message),
    );
  }, [a.id, elegidas.join(','), idioma]);
  const word = () => {
    if (!s) return;
    const titulos = s.idioma === 'ca' ? ['Carta de presentació', 'Memòria', 'Pressupost', 'Com presentar-la'] : ['Carta de presentación', 'Memoria', 'Presupuesto', 'Cómo presentarla'];
    const partes = [s.carta, s.memoria, s.presupuesto, s.presentacion].map((t, i) => (i === 0 ? `<h1>${titulos[0]}</h1>` : '') + aHtml(t));
    const html = `<html><head><meta charset="utf-8"><style>body{font-family:Arial,sans-serif;font-size:11pt;line-height:1.4}h1{font-size:16pt}h2{font-size:13pt}h3{font-size:11.5pt}</style></head><body>${partes.join('<br style="page-break-before:always">')}</body></html>`;
    const url = URL.createObjectURL(new Blob(['\ufeff', html], { type: 'application/msword' }));
    const enl = document.createElement('a');
    enl.href = url;
    enl.download = `solicitud-${a.codigoBdns}.doc`;
    enl.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="carpeta-solicitud">
      <h4>1. Producciones que se presentan</h4>
      {!a.analisis.producciones.length ? (
        <p className="ayuda">Ninguna producción del catálogo tiene precio y estilo que encajen: revisa las fichas del Catálogo.</p>
      ) : (
        <p className="ayuda">Marcadas, las que la app propone (el motivo, al lado). Puedes cambiarlas: la carta, la memoria y el presupuesto se rehacen solos.</p>
      )}
      <div className="producciones-ayuda">
        {a.analisis.producciones.map((p) => (
          <label key={p.id} className="casilla">
            <input type="checkbox" checked={elegidas.includes(p.id)} onChange={() => setElegidas((xs) => (xs.includes(p.id) ? xs.filter((x) => x !== p.id) : [...xs, p.id]))} />
            <span>
              <strong>{p.nombre}</strong> · caché {euros(p.precio)}
              {p.recomendada && <span className="etiqueta-propuesta"> Propuesta</span>}
              <br />
              <span className="ayuda">{p.motivo}</span>
            </span>
          </label>
        ))}
      </div>
      {s && (
        <>
          <h4>2. Revisa los textos y completa lo que está entre [corchetes]</h4>
          <div className="barra-herramientas">
            <div className="segmentado segmentado-corto" role="tablist" aria-label="Idioma">
              {(
                [
                  ['es', 'Castellano'],
                  ['ca', 'Catalán'],
                ] as ['es' | 'ca', string][]
              ).map(([v, n]) => (
                <button key={v} type="button" role="tab" aria-selected={s.idioma === v} className={s.idioma === v ? 'activa' : ''} onClick={() => setIdioma(v)}>
                  {n}
                </button>
              ))}
            </div>
            <span className="ayuda">
              Presupuesto {euros(s.coste)}
              {s.importe != null ? ` · se piden ${euros(s.importe)}` : ' · el importe a pedir lo decides tú (las bases no lo dicen claro)'}
            </span>
            <button type="button" className="boton" onClick={word}>
              Descargar en Word
            </button>
          </div>
          {conIa && <ConIa a={a} elegidas={elegidas} idioma={idioma ?? s.idioma} idiomaPorDefecto={idioma === undefined} />}
          <Plegable plegado={conIa} resumen="Borrador básico sin IA (carta, memoria, presupuesto y cómo presentarla)">
          <p className="llamada">
            Es un borrador hecho con lo que ya hay en la app (fichas de las producciones, datos de la convocatoria): adapta los objetivos y la memoria a lo que pide cada convocatoria.
            Después, <strong>3. preséntala</strong> en la sede electrónica (lo explica el último apartado). La app no envía nada.
          </p>
          <Bloque titulo={s.idioma === 'ca' ? 'Carta de presentació' : 'Carta de presentación'} texto={s.carta} />
          <Bloque titulo={s.idioma === 'ca' ? 'Memòria del projecte' : 'Memoria del proyecto'} texto={s.memoria} />
          <Bloque titulo={s.idioma === 'ca' ? 'Pressupost' : 'Presupuesto'} texto={s.presupuesto} />
          <Bloque titulo={s.idioma === 'ca' ? 'Com presentar-la' : 'Cómo presentarla'} texto={s.presentacion} />
          </Plegable>
          {ia && !conIa && <ConIa a={a} elegidas={elegidas} idioma={idioma ?? s.idioma} idiomaPorDefecto={idioma === undefined} />}
        </>
      )}
      {error && <p className="error">{error}</p>}
    </div>
  );
}

/** El análisis de una ayuda y el botón para preparar su solicitud (en la lista y en la ficha de la convocatoria). */
export function AnalisisAyuda({ a, conTitulo = true }: { a: AyudaEntidad; conTitulo?: boolean }) {
  const [abiertaCarpeta, setAbiertaCarpeta] = useState(false);
  const [nombre, tono] = VEREDICTO[a.analisis.veredicto];
  return (
    <>
      <div className="cabecera-ayuda">
        <span className={`sigla ${tono}`}>{nombre}</span>
        <div>
          {conTitulo ? (
            <>
              <h3>
                <a href={enlace('convocatoria', a.id)}>{a.titulo}</a>
              </h3>
              <p className="ayuda">
                {a.organo} · {a.ambito}
              </p>
            </>
          ) : (
            <h3>{a.analisis.veredicto === 'si' ? 'Os sirve' : a.analisis.veredicto === 'quiza' ? 'Puede serviros: hay algo que comprobar' : 'No os sirve'}</h3>
          )}
        </div>
      </div>
      {a.ia && (
        <p className={`lectura-ia veredicto-${a.ia.veredicto}`}>
          <strong>Leídas las bases con IA ({new Date(a.ia.creado).toLocaleDateString('es-ES')}):</strong> {a.ia.motivo}
        </p>
      )}
      {a.preparadaIa && a.analisis.veredicto !== 'no' && (
        <p className="etiqueta-propuesta">✓ Solicitud preparada con IA el {new Date(a.preparadaIa).toLocaleDateString('es-ES')}: lista para revisar</p>
      )}
      <p>
        <strong>{a.plazo.texto}</strong>
        {!abierta(a) && a.proxima && <span className="ayuda"> · Próxima edición prevista: {mes(a.proxima)} (estimación por los años anteriores)</span>}
      </p>
      {a.analisis.descarte ? (
        !a.ia && <p className="ayuda">Motivo: {a.analisis.descarte}</p>
      ) : (
        <>
          {a.analisis.aFavor.length > 0 && (
            <ul className="lista-motivos a-favor">
              {a.analisis.aFavor.map((x) => (
                <li key={x}>✓ {x}</li>
              ))}
            </ul>
          )}
          {a.analisis.dudas.length > 0 && (
            <ul className="lista-motivos dudas">
              {a.analisis.dudas.map((x) => (
                <li key={x}>? {x}</li>
              ))}
            </ul>
          )}
          <p>
            <button type="button" className="boton" onClick={() => setAbiertaCarpeta((x) => !x)}>
              {abiertaCarpeta ? 'Cerrar la solicitud' : a.preparadaIa ? 'Revisar la solicitud preparada' : 'Preparar la solicitud'}
            </button>{' '}
            {a.urlBases && (
              <a href={a.urlBases} target="_blank" rel="noreferrer">
                Leer las bases
              </a>
            )}
          </p>
          {abiertaCarpeta && <Carpeta a={a} />}
        </>
      )}
    </>
  );
}

/** En la ficha de una convocatoria: «¿Os sirve?» y la solicitud. */
export function AnalisisEnFicha({ id }: { id: string }) {
  const usuario = useCuenta().cuenta?.usuario;
  const [a, setA] = useState<AyudaEntidad | null>(null);
  useEffect(() => {
    if (usuario) crm.ayudaEntidad(id).then(setA, () => setA(null));
  }, [usuario?.email, id]);
  if (!usuario || !a) return null;
  return (
    <section className="bloque tarjeta-ayuda">
      <p className="ayuda">¿La puede pedir ArsVia? Revisión automática del extracto y las bases:</p>
      <AnalisisAyuda a={a} conTitulo={false} />
    </section>
  );
}

const QUE: Record<FechaSolicitud['tipo'], string> = { preparar: 'Empezar a preparar', abre: 'Abre el plazo', prevista: 'Se espera la convocatoria', cierra: 'Cierra el plazo' };

/** Calendario de solicitudes: por meses, cuándo preparar, cuándo abre y cuándo cierra cada ayuda que interesa. */
function Calendario({ items, token }: { items: AyudaEntidad[]; token: string | undefined }) {
  const fechas = items.flatMap((a) => a.fechas).sort((x, y) => x.fecha.localeCompare(y.fecha));
  const meses = new Map<string, FechaSolicitud[]>();
  for (const f of fechas) meses.set(f.fecha.slice(0, 7), [...(meses.get(f.fecha.slice(0, 7)) ?? []), f]);
  return (
    <div className="calendario-solicitudes">
      <p className="ayuda">
        Para cada ayuda que interesa: cuándo empezar a preparar la solicitud (un mes antes de que abra), cuándo abre y cuándo cierra. Las fechas marcadas como «estimada» salen de los años
        anteriores. Los días clave también salen en «Para hoy» y llegan por correo.
      </p>
      {token && (
        <Suscribir
          ruta={`/api/solicitudes.ics?token=${encodeURIComponent(token)}`}
          nota="Añádelo una vez a Google Calendar o al calendario del móvil y se actualiza solo con las ayudas que la app vaya encontrando."
        />
      )}
      {!fechas.length && <p className="vacio-suave">No hay fechas próximas de ayudas que interesen.</p>}
      {[...meses].map(([m, fs]) => (
        <section key={m} className="bloque">
          <h3>{mes(m)}</h3>
          <ul className="lista-fechas">
            {fs.map((f) => (
              <li key={`${f.tipo}-${f.ayuda.id}-${f.fecha}`}>
                <span className={`sigla ${f.tipo === 'cierra' ? 'tono-ambar' : f.tipo === 'preparar' ? 'tono-azul' : 'tono-verde'}`}>{f.tipo === 'preparar' && f.yaTocaba ? 'Ya' : f.fecha.slice(8, 10)}</span>
                <span>
                  <strong>{QUE[f.tipo]}</strong>
                  {f.estimada && <span className="ayuda"> · estimada</span>}
                  <br />
                  <a href={enlace('convocatoria', f.ayuda.id)}>{f.ayuda.titulo}</a>
                  <span className="ayuda"> · {f.ayuda.organo}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function AyudasEntidad() {
  const usuario = useCuenta().cuenta?.usuario;
  const [items, setItems] = useState<AyudaEntidad[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<Filtro>('abiertas');
  useEffect(() => {
    if (usuario) crm.ayudasEntidad().then((r) => setItems(r.items), (e: Error) => setError(e.message));
  }, [usuario?.email]);
  if (!usuario) return <p className="llamada">Es de tu cuenta: <a href="#/cuenta">entra</a>.</p>;
  if (error) return <p className="error">{error}</p>;
  if (!items) return <p className="ayuda">Revisando las ayudas… (la primera vez del día tarda un poco: lee las bases)</p>;
  const sirven = items.filter((a) => a.analisis.veredicto !== 'no');
  const grupos: Record<Filtro, AyudaEntidad[]> = {
    abiertas: sirven.filter(abierta),
    proximas: sirven.filter((a) => !abierta(a)),
    calendario: [],
    descartadas: items.filter((a) => a.analisis.veredicto === 'no'),
  };
  const visibles = grupos[filtro];
  return (
    <div className="ayudas-entidad">
      <section className="bloque como-funciona">
        <h3>Cómo funciona</h3>
        <ol>
          <li>
            La app revisa cada subvención para ArsVia (asociación sin ánimo de lucro, Sitges): si admite asociaciones, el territorio (también fuera de Cataluña, si no exige tener la sede
            allí), qué financia, el estilo y el importe. <strong>Sí</strong> = encaja; <strong>Quizá</strong> = encaja, pero hay algo que comprobar en las bases (lo dice con un «?»).
          </li>
          <li>
            En las que interesan, <strong>Preparar la solicitud</strong>: propone las producciones y escribe la carta, la memoria y el presupuesto. Se revisan, se completa lo que está entre
            [corchetes] y se descarga en Word.
          </li>
          <li>Se presenta en la sede electrónica del organismo (la app no envía nada).</li>
        </ol>
        <p className="ayuda">Es una lectura automática del extracto y las bases: puede equivocarse, por eso enseña siempre el motivo.</p>
      </section>
      <div className="segmentado" role="tablist" aria-label="Qué ayudas ver">
        {(
          [
            ['abiertas', `Abiertas ahora (${grupos.abiertas.length})`],
            ['proximas', `Para la próxima edición (${grupos.proximas.length})`],
            ['calendario', 'Calendario'],
            ['descartadas', `Descartadas (${grupos.descartadas.length})`],
          ] as [Filtro, string][]
        ).map(([v, n]) => (
          <button key={v} type="button" role="tab" aria-selected={filtro === v} className={filtro === v ? 'activa' : ''} onClick={() => setFiltro(v)}>
            {n}
          </button>
        ))}
      </div>
      {filtro === 'calendario' && <Calendario items={sirven} token={usuario.tokenCalendario} />}
      {filtro !== 'calendario' && !visibles.length && (
        <p className="vacio-suave">
          {filtro === 'abiertas'
            ? 'Ahora mismo no hay ninguna abierta que sirva. Mira «Para la próxima edición»: muchas se repiten cada año y se pueden preparar con tiempo.'
            : 'Nada por aquí.'}
        </p>
      )}
      <ul className="lista-ayudas-entidad">
        {visibles.map((a) => (
          <li key={a.id} className="bloque tarjeta-ayuda">
            <AnalisisAyuda a={a} />
          </li>
        ))}
      </ul>
    </div>
  );
}
