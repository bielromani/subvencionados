// Ayudas para pedir: las subvenciones que podría pedir la entidad, con el análisis automático («sí», «quizá» o «no»
// con el motivo), lo que cubrirían de cada producción y la carpeta de la solicitud preparada para revisar.
import { useEffect, useState } from 'react';
import { type AyudaEntidad, crm, type Solicitud } from '../crm';
import { enlace } from '../ruta';
import { useCuenta } from '../sincronizar';

type Filtro = 'abiertas' | 'proximas' | 'descartadas';
const euros = (n: number) => `${Math.round(n).toLocaleString('es-ES')} €`;
const VEREDICTO = { si: ['Sí', 'tono-verde'], quiza: ['Quizá', 'tono-ambar'], no: ['No', 'tono-gris'] } as const;
const abierta = (a: AyudaEntidad) => a.plazo.estado === 'abierta' || a.plazo.estado === 'proxima';
const mes = (aaaamm: string) => new Date(`${aaaamm}-01T00:00:00Z`).toLocaleDateString('es-ES', { month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Un texto de la carpeta, con su botón de copiar. */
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
            void navigator.clipboard.writeText(texto).then(() => {
              setCopiado(true);
              setTimeout(() => setCopiado(false), 1500);
            })
          }
        >
          {copiado ? 'Copiado' : 'Copiar'}
        </button>
      </div>
      <pre className="texto-solicitud">{texto}</pre>
    </section>
  );
}

/** La carpeta: elegir las producciones y ver la carta, la memoria, el presupuesto y cómo presentarla. */
function Carpeta({ a }: { a: AyudaEntidad }) {
  const [elegidas, setElegidas] = useState<string[]>(a.analisis.producciones.slice(0, 1).map((p) => p.id));
  const [idioma, setIdioma] = useState<'es' | 'ca' | undefined>(undefined);
  const [s, setS] = useState<Solicitud | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!elegidas.length) return setS(null);
    crm.solicitud(a.id, elegidas, idioma).then(
      (r) => (setS(r), setError(null)),
      (e: Error) => setError(e.message),
    );
  }, [a.id, elegidas.join(','), idioma]);
  const descargar = () => {
    if (!s) return;
    const todo = [s.carta, s.memoria, s.presupuesto, s.presentacion].join('\n\n\n');
    const url = URL.createObjectURL(new Blob([todo], { type: 'text/plain;charset=utf-8' }));
    const enl = document.createElement('a');
    enl.href = url;
    enl.download = `solicitud-${a.codigoBdns}.txt`;
    enl.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="carpeta-solicitud">
      <h4>Producciones de la solicitud</h4>
      {!a.analisis.producciones.length && <p className="ayuda">Ninguna producción del catálogo tiene precio o estilo que encaje: revisa las fichas del Catálogo.</p>}
      <div className="producciones-ayuda">
        {a.analisis.producciones.map((p) => (
          <label key={p.id} className="casilla">
            <input type="checkbox" checked={elegidas.includes(p.id)} onChange={() => setElegidas((xs) => (xs.includes(p.id) ? xs.filter((x) => x !== p.id) : [...xs, p.id]))} />
            {p.nombre} · caché {euros(p.precio)}
            {p.cubre != null && <span className="ayuda"> · cubriría hasta {euros(p.cubre)}</span>}
          </label>
        ))}
      </div>
      {s && (
        <>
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
              {s.importe != null ? ` · se piden ${euros(s.importe)}` : ' · importe por decidir (las bases no lo dicen claro)'}
            </span>
            <button type="button" className="accion" onClick={descargar}>
              Descargar todo (.txt)
            </button>
          </div>
          <p className="llamada">
            Es un borrador para revisar: lo que está entre [corchetes] hay que completarlo, y conviene adaptar los objetivos y la memoria a lo que pide cada convocatoria. La app no envía nada: se
            presenta en la sede electrónica, normalmente con el certificado digital.
          </p>
          <Bloque titulo="Carta de presentación" texto={s.carta} />
          <Bloque titulo="Memoria del proyecto" texto={s.memoria} />
          <Bloque titulo="Presupuesto" texto={s.presupuesto} />
          <Bloque titulo="Cómo presentarla" texto={s.presentacion} />
        </>
      )}
      {error && <p className="error">{error}</p>}
    </div>
  );
}

function Tarjeta({ a }: { a: AyudaEntidad }) {
  const [abiertaCarpeta, setAbiertaCarpeta] = useState(false);
  const [nombre, tono] = VEREDICTO[a.analisis.veredicto];
  return (
    <li className="bloque tarjeta-ayuda">
      <div className="cabecera-ayuda">
        <span className={`sigla ${tono}`}>{nombre}</span>
        <div>
          <h3>
            <a href={enlace('convocatoria', a.id)}>{a.titulo}</a>
          </h3>
          <p className="ayuda">
            {a.organo} · {a.ambito}
          </p>
        </div>
      </div>
      <p>
        <strong>{a.plazo.texto}</strong>
        {!abierta(a) && a.proxima && <span className="ayuda"> · Próxima edición prevista: {mes(a.proxima)} (estimación por los años anteriores)</span>}
      </p>
      {a.analisis.descarte ? (
        <p className="ayuda">No sirve: {a.analisis.descarte}</p>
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
            {a.urlBases && (
              <a href={a.urlBases} target="_blank" rel="noreferrer">
                Bases
              </a>
            )}{' '}
            <button type="button" className="boton" onClick={() => setAbiertaCarpeta((x) => !x)}>
              {abiertaCarpeta ? 'Cerrar la solicitud' : 'Preparar la solicitud'}
            </button>
          </p>
          {abiertaCarpeta && <Carpeta a={a} />}
        </>
      )}
    </li>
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
    descartadas: items.filter((a) => a.analisis.veredicto === 'no'),
  };
  const visibles = grupos[filtro];
  return (
    <div className="ayudas-entidad">
      <p className="ayuda">
        Revisadas automáticamente para ArsVia (asociación sin ánimo de lucro, Sitges): quién puede pedirla, territorio (también fuera de Cataluña si no exige tener la sede allí), qué financia,
        estilo e importe. «Sí» = encaja y no queda nada importante por mirar; «Quizá» = encaja, pero hay algo que comprobar en las bases. Es una lectura automática del extracto y las bases:
        puede equivocarse, por eso cada motivo se puede comprobar.
      </p>
      <div className="segmentado" role="tablist" aria-label="Qué ayudas ver">
        {(
          [
            ['abiertas', `Abiertas ahora (${grupos.abiertas.length})`],
            ['proximas', `Para la próxima edición (${grupos.proximas.length})`],
            ['descartadas', `Descartadas (${grupos.descartadas.length})`],
          ] as [Filtro, string][]
        ).map(([v, n]) => (
          <button key={v} type="button" role="tab" aria-selected={filtro === v} className={filtro === v ? 'activa' : ''} onClick={() => setFiltro(v)}>
            {n}
          </button>
        ))}
      </div>
      {!visibles.length && (
        <p className="vacio-suave">
          {filtro === 'abiertas'
            ? 'Ahora mismo no hay ninguna abierta que sirva. Mira «Para la próxima edición»: muchas se repiten cada año y se pueden preparar con tiempo.'
            : 'Nada por aquí.'}
        </p>
      )}
      <ul className="lista-ayudas-entidad">
        {visibles.map((a) => (
          <Tarjeta key={a.id} a={a} />
        ))}
      </ul>
    </div>
  );
}
