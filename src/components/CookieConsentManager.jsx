import { useCallback, useEffect, useRef, useState } from 'react';
import useCookieConsent from '../hooks/useCookieConsent';

const COOKIE_NOTICE = (
  <>
    Usamos cookies necesarias para el funcionamiento y la seguridad del sitio. Actualmente no hay cookies de analítica configuradas. Puedes administrar tus preferencias cuando quieras. Más información en nuestra{' '}
    <a href="#politica-cookies" className="font-semibold underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
      Política de cookies
    </a>{' '}
    y en la{' '}
    <a href="#politica-datos" className="font-semibold underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
      Política de tratamiento de datos
    </a>.
  </>
);

function PreferenceDialog({ categories, onClose, onSave }) {
  const [analytics, setAnalytics] = useState(categories.analytics);
  const dialogRef = useRef(null);
  const titleRef = useRef(null);

  useEffect(() => {
    titleRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;

      const focusable = [...dialogRef.current.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      )];
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === titleRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-primary/60 p-0 sm:items-center sm:p-4 print:hidden"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:max-w-xl sm:rounded-2xl">
        <section
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-preferences-title"
          className="max-h-[90dvh] overflow-y-auto p-5 text-on-surface sm:p-7"
        >
          <h2
            id="cookie-preferences-title"
            ref={titleRef}
            tabIndex="-1"
            className="font-headline-md text-headline-md text-primary focus:outline-none"
          >
            Preferencias de cookies
          </h2>
          <p className="mt-2 text-sm text-secondary">
            Elige si autorizas el uso de cookies de analítica. Las necesarias permanecen activas para que el sitio funcione.
          </p>

          <div className="mt-6 space-y-4">
            <div className="rounded-lg border border-outline-variant p-4">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-semibold text-primary">Necesarias</h3>
                <input
                  type="checkbox"
                  checked
                  disabled
                  aria-label="Cookies necesarias, siempre activas"
                  className="h-5 w-5 accent-industrial-orange"
                />
              </div>
              <p className="mt-2 text-sm text-secondary">
                Permiten funciones esenciales del sitio, conservar la decisión de consentimiento y mantener la sesión segura.
              </p>
            </div>
            <div className="rounded-lg border border-outline-variant p-4">
              <div className="flex items-center justify-between gap-4">
                <label htmlFor="cookie-analytics" className="font-semibold text-primary">Analítica</label>
                <input
                  id="cookie-analytics"
                  type="checkbox"
                  checked={analytics}
                  onChange={(event) => setAnalytics(event.target.checked)}
                  className="h-5 w-5 accent-industrial-orange focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-industrial-orange"
                />
              </div>
              <p className="mt-2 text-sm text-secondary">
                Esta categoría está reservada para medir el uso del sitio. Actualmente no hay herramientas de analítica configuradas.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onSave(analytics)}
              className="rounded-lg border-2 border-primary bg-primary px-4 py-3 text-center font-semibold text-white hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-industrial-orange"
            >
              Guardar preferencias
            </button>
            <button
              type="button"
              onClick={() => onSave(false)}
              className="rounded-lg border-2 border-primary bg-white px-4 py-3 text-center font-semibold text-primary hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-industrial-orange"
            >
              Rechazar no esenciales
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function CookieConsentManager() {
  const { hasDecision, categories, save } = useCookieConsent();
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const triggerRef = useRef(null);
  const bannerRef = useRef(null);
  const showBanner = !hasDecision;

  useEffect(() => {
    const banner = bannerRef.current;
    if (!banner) return undefined;
    const page = document.documentElement;
    const updateOffset = () => page.style.setProperty('--cookie-banner-height', `${Math.ceil(banner.getBoundingClientRect().height)}px`);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updateOffset);
    updateOffset();
    observer?.observe(banner);
    return () => {
      observer?.disconnect();
      page.style.removeProperty('--cookie-banner-height');
    };
  }, [showBanner]);

  useEffect(() => {
    const openPreferences = (event) => {
      triggerRef.current = event.detail?.trigger || document.activeElement;
      setPreferencesOpen(true);
    };
    window.addEventListener('cookie-preferences-open', openPreferences);
    return () => window.removeEventListener('cookie-preferences-open', openPreferences);
  }, []);

  const closePreferences = useCallback(() => {
    setPreferencesOpen(false);
    requestAnimationFrame(() => {
      const target = triggerRef.current?.isConnected
        ? triggerRef.current
        : document.querySelector('[data-cookie-preferences-trigger]');
      target?.focus?.({ preventScroll: true });
    });
  }, []);

  const savePreferences = (analytics, restoreFocus = false) => {
    save(analytics);
    setPreferencesOpen(false);
    setConfirmation('Tus preferencias de cookies se guardaron.');
    if (restoreFocus) {
      requestAnimationFrame(() => {
        const target = triggerRef.current?.isConnected
          ? triggerRef.current
          : document.querySelector('[data-cookie-preferences-trigger]');
        target?.focus?.({ preventScroll: true });
      });
    }
  };

  return (
    <>
      {showBanner && (
        <section
          ref={bannerRef}
          aria-label="Aviso de cookies"
          className="fixed inset-x-0 bottom-0 z-[70] max-h-[55dvh] overflow-y-auto border-t border-white/20 bg-primary px-4 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))] text-white shadow-2xl sm:px-6 sm:py-4 print:hidden"
        >
          <div className="mx-auto max-w-container-max">
            <p className="text-sm leading-relaxed">{COOKIE_NOTICE}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => savePreferences(true)}
                className="rounded-lg border-2 border-white bg-white px-4 py-2.5 text-center font-semibold text-primary hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Aceptar todas
              </button>
              <button
                type="button"
                onClick={() => savePreferences(false)}
                className="rounded-lg border-2 border-white bg-primary px-4 py-2.5 text-center font-semibold text-white hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Rechazar no esenciales
              </button>
              <button
                type="button"
                onClick={(event) => {
                  triggerRef.current = event.currentTarget;
                  setPreferencesOpen(true);
                }}
                className="rounded-lg border-2 border-white bg-primary px-4 py-2.5 text-center font-semibold text-white hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Configurar
              </button>
            </div>
          </div>
        </section>
      )}
      {preferencesOpen && (
        <PreferenceDialog
          categories={categories}
          onClose={closePreferences}
          onSave={(analytics) => savePreferences(analytics, true)}
        />
      )}
      <p className="sr-only" role="status" aria-live="polite">{confirmation}</p>
    </>
  );
}
