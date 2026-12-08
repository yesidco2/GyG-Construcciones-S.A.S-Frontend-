import { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../../services/api';
import { describeRequestError } from '../../services/requestErrors';

const etiquetas = { VALIDADA: 'Validada', POR_REVISAR: 'Por revisar', CORRECCION: 'Requiere corrección', PENDIENTE: 'Pendiente', NO_REALIZO: 'No realizó' };
const fecha = (value) => value ? new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Bogota' }).format(new Date(value)) : '—';

export default function HistoricoInducciones({ base, refreshKey = 0 }) {
  const [data, setData] = useState({ resumen: {}, jornadas: [] });
  const [detalle, setDetalle] = useState(null);
  const [seleccion, setSeleccion] = useState('');
  const [filtro, setFiltro] = useState('todas');
  const [texto, setTexto] = useState('');
  const [error, setError] = useState('');
  const [descargando, setDescargando] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const cargar = () => apiFetch(base + '/historico', { signal: controller.signal })
      .then(setData).catch((e) => {
        if (!controller.signal.aborted) setError(describeRequestError(e, 'No pudimos cargar el histórico de inducciones.'));
      });
    cargar();
    const timer = window.setInterval(cargar, 15000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, [base, refreshKey]);

  useEffect(() => {
    if (!seleccion) { setDetalle(null); return undefined; }
    const controller = new AbortController();
    apiFetch(base + '/asignaciones/' + seleccion + '/historico', { signal: controller.signal })
      .then(setDetalle).catch((e) => {
        if (!controller.signal.aborted) setError(describeRequestError(e, 'No pudimos cargar los resultados de la jornada.'));
      });
    return () => controller.abort();
  }, [base, seleccion]);

  const jornadas = useMemo(() => data.jornadas.filter((item) => {
    const coincide = item.titulo?.toLowerCase().includes(texto.toLowerCase());
    return coincide && (filtro === 'todas' || (filtro === 'cerradas' ? item.cerrada_en : !item.cerrada_en));
  }), [data.jornadas, filtro, texto]);

  async function descargar(tipo) {
    setDescargando(tipo); setError('');
    try {
      const blob = await apiFetch(base + '/asignaciones/' + seleccion + '/informe/' + tipo + '.pdf', { responseType: 'blob', headers: { Accept: 'application/pdf' } });
      const href = URL.createObjectURL(blob); const link = document.createElement('a');
      link.href = href; link.download = `induccion-${tipo}-${seleccion}.pdf`; link.click(); URL.revokeObjectURL(href);
      const actualizado = await apiFetch(base + '/asignaciones/' + seleccion + '/historico'); setDetalle(actualizado);
    } catch (e) {
      setError(describeRequestError(e, 'No pudimos completar la descarga del informe. Inténtalo de nuevo.'));
    } finally { setDescargando(''); }
  }

  const r = data.resumen || {};
  return <section className="sst-history" aria-labelledby="sst-history-title">
    <div className="sst-history__heading">
      <div><span className="sst-eyebrow">Trazabilidad SST</span><h3 id="sst-history-title">Histórico y resultados</h3><p>Compara jornadas, identifica pendientes y conserva informes verificables.</p></div>
      <div className="sst-history__filters">
        <input aria-label="Buscar jornada" placeholder="Buscar inducción" value={texto} onChange={(e) => setTexto(e.target.value)} />
        <select aria-label="Filtrar jornadas" value={filtro} onChange={(e) => setFiltro(e.target.value)}><option value="todas">Todas</option><option value="cerradas">Cerradas</option><option value="abiertas">Abiertas</option></select>
      </div>
    </div>
    {error && <p className="sst-history__error" role="alert">{error}</p>}
    <div className="sst-history__metrics">
      <Metric label="Jornadas" value={r.jornadas || 0} />
      <Metric label="Trabajadores" value={r.trabajadores || 0} />
      <Metric label="Entregaron" value={`${r.porcentaje_entrega || 0}%`} progress={r.porcentaje_entrega} />
      <Metric label="Completaron" value={`${r.porcentaje_completado || 0}%`} progress={r.porcentaje_completado} />
    </div>
    <div className="sst-history__layout">
      <div className="sst-history__timeline" aria-label="Comparativo de jornadas">
        {jornadas.length === 0 && <p className="sst-history__empty">Aún no hay jornadas que coincidan con el filtro.</p>}
        {jornadas.map((item) => <button type="button" key={item.id} className={'sst-journey ' + (seleccion === item.id ? 'is-active' : '')} onClick={() => setSeleccion(item.id)}>
          <span className="sst-journey__date">{fecha(item.creada_en)}</span><strong>{item.titulo}</strong>
          <span>{item.total} asignados · {item.cerrada_en ? 'Cerrada' : 'En curso'}</span>
          <span className="sst-journey__bars"><i style={{ width: `${item.porcentaje_entrega}%` }} /><i style={{ width: `${item.porcentaje_completado}%` }} /></span>
          <span className="sst-journey__legend">Entregó {item.porcentaje_entrega}% · Validó {item.porcentaje_completado}%</span>
        </button>)}
      </div>
      <div className="sst-history__detail">
        {!detalle && <div className="sst-history__empty"><strong>Selecciona una jornada</strong><span>Verás participantes, resultados e informes.</span></div>}
        {detalle && <>
          <div className="sst-history__detail-head"><div><span className="sst-eyebrow">Jornada seleccionada</span><h4>{detalle.jornada.titulo}</h4><p>{fecha(detalle.jornada.creada_en)} · {detalle.jornada.cerrada_en ? 'Cerrada' : 'En curso'}</p></div>
            <div className="sst-history__downloads"><button type="button" disabled={!!descargando} onClick={() => descargar('general')}>{descargando === 'general' ? 'Generando…' : 'PDF general'}</button><button type="button" disabled={!!descargando} onClick={() => descargar('evidencias')}>{descargando === 'evidencias' ? 'Generando…' : 'PDF evidencias'}</button></div>
          </div>
          <div className="sst-history__table-wrap"><table><thead><tr><th>Trabajador</th><th>Estado</th><th>Entregó</th><th>Resultado</th><th>Revisión</th></tr></thead><tbody>
            {detalle.trabajadores.map((p) => <tr key={p.id}><td><strong>{p.nombre}</strong><small>#{p.numero}</small></td><td><span className={'sst-status sst-status--' + p.estado_historico.toLowerCase()}>{etiquetas[p.estado_historico] || p.estado_historico}</span></td><td>{p.entrego ? 'Sí' : 'No'}</td><td>{p.aciertos}/{p.total_preguntas}</td><td>{fecha(p.revisada_en)}{p.revisor && <small>{p.revisor}</small>}{p.observacion && <small>{p.observacion}</small>}</td></tr>)}
          </tbody></table></div>
          {detalle.informes?.length > 0 && <div className="sst-history__audit"><strong>Informes generados</strong>{detalle.informes.map((i) => <span key={i.id}>{i.tipo === 'GENERAL' ? 'General' : 'Evidencias'} · {fecha(i.generado_en)} · huella {i.huella.slice(0, 12)}…</span>)}</div>}
        </>}
      </div>
    </div>
  </section>;
}

function Metric({ label, value, progress }) {
  return <div className="sst-metric"><span>{label}</span><strong>{value}</strong>{progress !== undefined && <span className="sst-metric__bar"><i style={{ width: `${progress || 0}%` }} /></span>}</div>;
}
