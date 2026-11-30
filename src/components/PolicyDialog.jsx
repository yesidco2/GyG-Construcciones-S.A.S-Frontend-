import { useEffect, useRef } from 'react';

export default function PolicyDialog({ title, onClose, children }) {
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    const previousActiveElement = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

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
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      if (previousActiveElement?.isConnected) previousActiveElement.focus();
    };
  }, [onClose]);

  return (
    <div
      id="policy-dialog-scroll-container"
      className="fixed inset-0 z-[85] flex items-center justify-center overflow-y-auto bg-primary/95 p-2 sm:p-5 print:static print:inset-auto print:z-auto print:block print:overflow-visible print:bg-white print:p-0"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        id="policy-dialog-frame"
        role="dialog"
        aria-modal="true"
        aria-labelledby="policy-dialog-title"
        className="relative mx-auto max-h-[calc(100dvh-1rem)] w-full max-w-3xl overflow-hidden rounded-xl bg-surface shadow-2xl sm:max-h-[80dvh] sm:rounded-2xl print:static print:mx-0 print:max-h-none print:max-w-none print:overflow-visible print:rounded-none print:bg-white print:shadow-none"
      >
        <div
          id="policy-dialog-content"
          className="max-h-[calc(100dvh-1rem)] overflow-y-auto overscroll-contain sm:max-h-[80dvh] print:static print:max-h-none print:overflow-visible"
        >
          <div className="policy-dialog-header sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-surface-variant bg-white px-3 py-2 sm:px-4 sm:py-3 print:hidden">
            <h2 id="policy-dialog-title" className="font-headline-sm text-headline-sm text-primary">{title}</h2>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              className="min-h-11 shrink-0 rounded-lg border border-surface-variant px-3 py-2 font-semibold text-primary hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-industrial-orange"
            >
              Cerrar
            </button>
          </div>
          {children}
        </div>
      </section>
    </div>
  );
}
