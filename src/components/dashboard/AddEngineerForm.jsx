import { useState } from 'react';
import { apiFetch } from '../../services/api';

const messages = new Map(Object.entries({
  AUTORIZADO: (email) => `${email} tiene autorización como ingeniero.`,
  INVITADO: (email) => `Invitación enviada a ${email}. La persona deberá confirmar su correo antes de iniciar sesión.`,
  PENDIENTE_CONFIRMACION: (email) => `Autorización registrada para ${email}. Falta que confirme su correo.`,
  YA_AUTORIZADO: (email) => `${email} ya tiene una autorización activa como ingeniero.`,
}));

export default function AddEngineerForm() {
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const email = new FormData(form).get('engineerEmail').trim().toLowerCase();
    setBusy(true);
    setError('');
    setResult('');

    try {
      const { estadoAlta } = await apiFetch('/api/admin/autorizados', {
        method: 'POST',
        timeoutMs: 30000,
        body: JSON.stringify({ email, rol: 'INGENIERO' }),
      });
      const message = messages.get(estadoAlta);
      if (!message) throw new Error('Estado de alta desconocido.');
      setResult(message(email));
      form.reset();
    } catch (failure) {
      setError(failure.status === 409
        ? 'El correo tiene un rol o una vinculación existente que impide agregarlo como ingeniero.'
        : 'No se pudo completar el alta. Intenta de nuevo.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="add-engineer-title" className="rounded-xl border border-outline-variant bg-surface p-4 sm:p-6">
      <h3 id="add-engineer-title" className="font-headline-sm text-headline-sm text-primary">Alta de ingenieros</h3>
      <form onSubmit={submit} className="mt-4 max-w-lg space-y-3">
        <div>
          <label htmlFor="engineer-email" className="mb-1 block text-sm font-semibold text-secondary">Correo del ingeniero</label>
          <input id="engineer-email" name="engineerEmail" type="email" autoComplete="off"
            required maxLength={254} disabled={busy}
            className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-primary focus:border-primary" />
        </div>
        <button type="submit" disabled={busy}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
          {busy ? 'Procesando…' : 'Confirmar alta'}
        </button>
        {result && <p role="status" className="break-words text-sm text-primary">{result}</p>}
        {error && <p role="alert" className="text-sm text-error">{error}</p>}
      </form>
    </section>
  );
}
