import { POLICY_URL } from '../config/privacy';

export default function Footer() {
  return (
    <footer className="portal-footer bg-primary w-full mt-lg border-t-4 print:hidden">
      <div className="grid w-full grid-cols-1 gap-y-8 px-6 py-xl text-center text-on-primary sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-3">
        <div className="mx-auto max-w-sm space-y-4 sm:col-span-2 lg:col-span-1">
          <div className="flex min-h-8 items-center justify-center gap-xs">
            <img src={`${import.meta.env.BASE_URL}gyg-mark.svg`} alt="" width="32" height="32" />
            <span className="font-headline-sm text-headline-sm font-bold text-tertiary-fixed">G&G</span>
          </div>
          <p className="font-body-sm text-body-sm text-on-primary/70">
            Consultoría de ingeniería de alta precisión y gestión integral de seguridad en el trabajo.
          </p>
          <div className="inline-flex border-2 border-industrial-orange px-sm py-xs rounded-full">
            <span className="font-label-caps text-label-caps text-industrial-orange uppercase tracking-[2px]">
              Compromiso con la Seguridad y la Vida
            </span>
          </div>
        </div>
        <div>
          <h4 className="font-label-caps text-label-caps text-white mb-4 flex min-h-8 items-center justify-center uppercase">Ecosistema</h4>
          <ul className="space-y-xs font-body-sm text-body-sm text-on-primary/70">
            <li>
              <a className="hover:text-on-primary hover:underline transition-all" href="#servicios">
                Servicios
              </a>
            </li>
            <li>
              <a className="hover:text-on-primary hover:underline transition-all" href="#portfolio">
                Portafolio
              </a>
            </li>
            <li>
              <a className="hover:text-on-primary hover:underline transition-all" href="#gestion-sst">
                Gestión SST
              </a>
            </li>
            <li>
              <a className="hover:text-on-primary hover:underline transition-all" href="#marco-legal-sst">
                Marco normativo SST
              </a>
            </li>
            <li>
              <a className="hover:text-on-primary hover:underline transition-all" href="#consultar-proyecto">
                Consulta de Proyecto
              </a>
            </li>
            <li>
              <a className="hover:text-on-primary hover:underline transition-all inline-flex items-center justify-center gap-1 text-industrial-orange font-medium" href="#login">
                <span className="material-symbols-outlined text-[14px]">lock</span>
                <span>Portal SST (Acceso Seguro)</span>
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="font-label-caps text-label-caps text-white mb-4 flex min-h-8 items-center justify-center uppercase">Compañía</h4>
          <ul className="space-y-xs font-body-sm text-body-sm text-on-primary/70">
            <li>
              <a className="hover:text-on-primary hover:underline transition-all" href="#nosotros">
                Nosotros
              </a>
            </li>
            <li>
              <a className="hover:text-on-primary hover:underline transition-all" href="#preguntas-frecuentes">
                Preguntas frecuentes
              </a>
            </li>
            <li>
              <a className="hover:text-on-primary hover:underline transition-all" href="#contacto">
                Contacto
              </a>
            </li>
            <li>
              <a className="hover:text-on-primary hover:underline transition-all" href={POLICY_URL}>
                Política de tratamiento de datos
              </a>
            </li>
            <li>
              <a className="hover:text-on-primary hover:underline transition-all" href="#politica-cookies">
                Política de cookies
              </a>
            </li>
            <li>
              <button
                type="button"
                data-cookie-preferences-trigger
                onClick={(event) => window.dispatchEvent(new CustomEvent('cookie-preferences-open', {
                  detail: { trigger: event.currentTarget },
                }))}
                className="hover:text-on-primary hover:underline transition-all"
              >
                Preferencias de cookies
              </button>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-md">
        <div className="mx-auto max-w-container-max px-md text-center text-on-primary/70">
          <p className="font-body-sm text-body-sm">NIT 900.XXX.XXX-1</p>
          <p className="font-body-sm text-body-sm">Medellín, Colombia</p>
          <p className="mt-xs font-body-sm text-body-sm text-on-primary/50">
            © 2024 G&G. Commitment to Safety and Life. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
