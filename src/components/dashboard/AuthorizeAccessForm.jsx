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
      className="portal-authorization-form w-full max-w-[45rem] scroll-m-4 focus:outline-none">
      <header className="portal-authorization-header portal-workspace-heading">
        <h3 id="authorize-access-title">Nueva autorización</h3>
      </header>
      <form onSubmit={submit} className="space-y-5">
        <fieldset disabled={busy} aria-describedby="authorization-role-help" className="min-w-0">
          <legend className="portal-authorization-label mb-2.5">Rol en el portal</legend>
          <div className="grid gap-2.5 min-[480px]:grid-cols-2">
            {roles.map(({ value, label }) => (
              <label key={value} className="portal-authorization-role flex min-h-14 cursor-pointer items-center gap-2.5 rounded-lg px-4 py-3 text-base font-semibold has-[:disabled]:cursor-wait sm:min-h-16">
                <input type="radio" name="role" value={value} checked={role === value}
                  className="h-5 w-5 shrink-0 accent-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                  onChange={() => { setRole(value); setError(''); setResult(''); }} />
                {label}
              </label>
            ))}
          </div>
          <p id="authorization-role-help" className="mt-2.5 text-body-sm">
            {authorizingAdmin
              ? 'El nuevo administrador podrá gestionar obras y autorizar accesos. Para ingresar, necesita una cuenta con este correo verificado.'
              : 'El ingeniero podrá crear obras y gestionar las que tenga asignadas. Si todavía no tiene cuenta, recibirá una invitación.'}
          </p>
        </fieldset>
        <div>
          <label htmlFor="authorization-email" className="portal-authorization-label block">Correo electrónico</label>
          <input id="authorization-email" name="email" type="email" autoComplete="off"
            required maxLength={254} disabled={busy}
            className="portal-authorization-email" />
        </div>
        <button type="submit" disabled={busy}
          className="portal-authorization-submit enabled:hover:brightness-90">
          {busy ? 'Autorizando…' : authorizingAdmin ? 'Autorizar administrador' : 'Autorizar ingeniero'}
        </button>
        {result && <p role="status" className="break-words text-sm text-primary">{result}</p>}
        {error && <p role="alert" className="text-sm text-error">{error}</p>}
      </form>
    </section>
  );
}
