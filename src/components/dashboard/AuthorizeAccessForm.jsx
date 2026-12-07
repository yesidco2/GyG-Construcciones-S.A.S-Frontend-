import { useEffect, useRef, useState } from 'react';
import { apiFetch } from '../../services/api';

const engineerMessages = new Map(Object.entries({
  AUTORIZADO: (email) => `${email} tiene autorización como ingeniero.`,
  INVITADO: (email) => `Invitación enviada a ${email}. La persona deberá confirmar su correo antes de iniciar sesión.`,
  PENDIENTE_CONFIRMACION: (email) => `Autorización registrada para ${email}. Falta que confirme su correo.`,
  YA_AUTORIZADO: (email) => `${email} ya tiene una autorización activa como ingeniero.`,
}));

const roles = [
  { value: 'INGENIERO', label: 'Ingeniero' },
  { value: 'ADMIN', label: 'Administrador' },
];

export default function AuthorizeAccessForm() {
  const section = useRef(null);
  const [role, setRole] = useState('INGENIERO');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const authorizingAdmin = role === 'ADMIN';

  useEffect(() => {
    section.current?.focus({ preventScroll: true });
    section.current?.scrollIntoView?.({ block: 'nearest' });
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const email = new FormData(form).get('email').trim().toLowerCase();
    setBusy(true);
    setError('');
    setResult('');

    try {
      const authorization = await apiFetch('/api/admin/autorizados', {
        method: 'POST',
        timeoutMs: 30000,
        body: JSON.stringify({ email, rol: role }),
      });
      const message = authorizingAdmin
        ? authorization?.rol === 'ADMIN' && authorization.activo && `Acceso de administrador autorizado para ${email}.`
        : engineerMessages.get(authorization?.estadoAlta)?.(email);
      if (!message) throw new Error('Respuesta de autorización inválida.');
      setResult(message);
      form.reset();
      setRole('INGENIERO');
    } catch (failure) {
      const messages = {
        403: 'Tu cuenta no tiene permiso para autorizar accesos.',
        409: 'El correo ya tiene una autorización o está vinculado a otro perfil.',
      };
      setError(messages[failure.status] || 'No se pudo completar la autorización. Intenta de nuevo.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section ref={section} tabIndex={-1} aria-labelledby="authorize-access-title"
      className="max-w-xl scroll-m-4 rounded-xl border border-outline-variant bg-surface p-4 sm:p-6">
      <h3 id="authorize-access-title" className="font-headline-sm text-headline-sm text-primary">Nueva autorización</h3>
      <form onSubmit={submit} className="mt-5 max-w-lg space-y-4">
        <fieldset disabled={busy} aria-describedby="authorization-role-help">
          <legend className="mb-2 block text-sm font-semibold text-secondary">Rol en el portal</legend>
          <div className="grid gap-2 min-[380px]:grid-cols-2">
            {roles.map(({ value, label }) => (
              <label key={value} className="flex min-h-11 items-center gap-2 rounded-lg border border-outline-variant bg-white px-3 py-2.5 text-sm font-semibold text-primary has-[:checked]:border-primary">
                <input type="radio" name="role" value={value} checked={role === value}
                  className="h-4 w-4 shrink-0 accent-primary"
                  onChange={() => { setRole(value); setError(''); setResult(''); }} />
                {label}
              </label>
            ))}
          </div>
          <p id="authorization-role-help" className="mt-2 text-sm text-secondary">
            {authorizingAdmin
              ? 'El nuevo administrador podrá gestionar obras y autorizar accesos. Para ingresar, necesita una cuenta con este correo verificado.'
              : 'El ingeniero podrá crear obras y gestionar las que tenga asignadas. Si todavía no tiene cuenta, recibirá una invitación.'}
          </p>
        </fieldset>
        <div>
          <label htmlFor="authorization-email" className="mb-1 block text-sm font-semibold text-secondary">Correo electrónico</label>
          <input id="authorization-email" name="email" type="email" autoComplete="off"
            required maxLength={254} disabled={busy}
            className="min-h-11 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-primary focus:border-primary" />
        </div>
        <button type="submit" disabled={busy}
          className="min-h-11 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
          {busy ? 'Autorizando…' : authorizingAdmin ? 'Autorizar administrador' : 'Autorizar ingeniero'}
        </button>
        {result && <p role="status" className="break-words text-sm text-primary">{result}</p>}
        {error && <p role="alert" className="text-sm text-error">{error}</p>}
      </form>
    </section>
  );
}
