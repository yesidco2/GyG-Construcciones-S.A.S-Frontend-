import { useEffect, useId, useState } from 'react';
import { apiFetch } from '../services/api';
import { describeProjectError } from '../services/projectService';
import { UserInputError } from '../services/requestErrors';

export async function uploadDocuments(projectId, files) {
  const failures = [];
  for (const file of files) {
    try {
      if (!file.size || file.size > 5 * 1024 * 1024) throw new UserInputError('El PDF debe pesar hasta 5 MB.');
      const body = new FormData();
      body.append('archivo', file);
      await apiFetch('/api/panel/obras/' + projectId + '/documentos', { method: 'POST', body, timeoutMs: 60000 });
    } catch (error) {
      failures.push(file.name + ': ' + describeProjectError(error, 'Falló la carga.'));
    }
  }
  return failures;
}

export function DocumentInput({ onChange, disabled }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-secondary">Documentos de la obra</label>
      <input id={id} type="file" multiple accept="application/pdf,.pdf" disabled={disabled}
        aria-describedby={id + '-help'}
        className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
        onChange={(event) => onChange(Array.from(event.target.files))} />
      <p id={id + '-help'} className="mt-1 text-sm text-secondary">
        Archivos PDF de hasta 5 MB. Visibles para quienes consulten la obra con su código.
      </p>
    </div>
  );
}

export default function ProjectDocuments({ projectId, documents, code, blocked, onRateLimit }) {
  const [list, setList] = useState(null);
  const [files, setFiles] = useState([]);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [listError, setListError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [revision, setRevision] = useState(0);
  const path = '/api/panel/obras/' + projectId + '/documentos';
  const visibleDocuments = projectId ? list : (documents ?? []);

  useEffect(() => {
    if (!projectId) return;
    const controller = new AbortController();
    apiFetch(path, { signal: controller.signal }).then((result) => {
      if (controller.signal.aborted) return;
      setList(result);
      setListError('');
    }).catch((err) => {
      if (!controller.signal.aborted) setListError(describeProjectError(err, 'No se pudieron cargar los documentos.'));
    });
    return () => controller.abort();
  }, [path, projectId, revision]);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview.url); }, [preview]);

  async function open(doc) {
    setError('');
    setBusy(true);
    setPreview(null);
    try {
      const url = projectId ? path + '/' + doc.id : '/api/obras/seguimiento/documentos/' + doc.id;
      const options = projectId ? {} : { method: 'POST', body: JSON.stringify({ codigo: code }) };
      const blob = await apiFetch(url, { ...options, responseType: 'blob', headers: { Accept: 'application/pdf' } });
      setPreview({ id: doc.id, url: URL.createObjectURL(blob), name: doc.nombre });
    } catch (err) {
      if (err.status === 429) onRateLimit?.(err);
      setError(describeProjectError(err, 'No se pudo abrir el PDF.'));
    } finally { setBusy(false); }
  }

  async function upload() {
    setBusy(true);
    setError('');
    try {
      const failures = await uploadDocuments(projectId, files);
      setError(failures.join(' '));
      setFiles([]);
      setList(null);
      setListError('');
      setRevision((value) => value + 1);
    } finally { setBusy(false); }
  }

  async function removeDocument() {
    if (!projectId || !deleteTarget || busy) return;
    setBusy(true);
    setError('');
    try {
      await apiFetch(path + '/' + deleteTarget.id, { method: 'DELETE' });
      setList((current) => current.filter((doc) => doc.id !== deleteTarget.id));
      if (preview?.id === deleteTarget.id) setPreview(null);
      setDeleteTarget(null);
    } catch (err) {
      setError(describeProjectError(err, 'No se pudo eliminar el documento.'));
    } finally { setBusy(false); }
  }

  return <section aria-label={projectId ? 'Documentos de la obra' : undefined}
    className={projectId ? 'space-y-4 border-t border-surface-variant pt-5' : 'space-y-3 rounded-2xl border border-surface-variant bg-white p-4'}>
    {!projectId && <h3 className="font-headline-sm text-headline-sm text-primary">Documentos de la obra</h3>}
    {projectId && <>
      <DocumentInput key={revision} onChange={setFiles} disabled={busy || Boolean(deleteTarget)} />
      <button type="button" disabled={busy || Boolean(deleteTarget) || files.length === 0} onClick={upload}
        className="rounded-lg bg-industrial-orange px-3 py-2 text-sm font-semibold text-white disabled:opacity-60">
        Guardar documentos seleccionados
      </button>
    </>}
    {listError ? (
      <p role="alert" className="text-sm text-error">{listError}{' '}
        <button type="button" disabled={busy} className="underline" onClick={() => {
          setListError('');
          setRevision((value) => value + 1);
        }}>Reintentar</button>
      </p>
    ) : visibleDocuments === null ? (
      <p role="status" className="text-sm">Cargando documentos…</p>
    ) : visibleDocuments.length === 0 ? (
      <p className="text-sm text-secondary">Esta obra todavía no tiene documentos.</p>
    ) : (
      <ul className="space-y-2">
        {visibleDocuments.map((doc) => (
          <li key={doc.id}>
            <button type="button" disabled={busy || blocked || Boolean(deleteTarget)}
              className="break-all text-left text-sm font-semibold text-primary underline"
              onClick={() => open(doc)}>Ver {doc.nombre}</button>
            {projectId && (
              <button type="button" disabled={busy} className="ml-3 text-sm text-error underline"
                aria-label={'Eliminar documento ' + doc.nombre}
                onClick={() => { setError(''); setDeleteTarget(doc); }}>Eliminar</button>
            )}
            {deleteTarget?.id === doc.id && (
              <div className="mt-2 rounded-lg border border-outline-variant bg-white p-3 text-sm">
                <p className="break-words">¿Eliminar {doc.nombre} de la obra?</p>
                <button type="button" disabled={busy} className="mt-2 text-error underline" onClick={removeDocument}>
                  {busy ? 'Eliminando…' : 'Confirmar eliminación de documento'}
                </button>
                <button type="button" disabled={busy} className="ml-3 underline" onClick={() => {
                  setError('');
                  setDeleteTarget(null);
                }}>Cancelar</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    )}
    {busy && !deleteTarget && <p role="status" className="text-sm">Procesando documentos…</p>}
    {error && <p role="alert" className="break-words text-sm text-error">{error}</p>}
    {preview && <a className="break-all text-sm font-semibold underline" href={preview.url} target="_blank" rel="noopener noreferrer">Abrir PDF: {preview.name}</a>}
  </section>;
}
