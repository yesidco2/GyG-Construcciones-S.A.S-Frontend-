# G&G Construcciones — Portal web

Aplicación web corporativa y operativa de **G&G Construcciones SST S.A.S.** Incluye el sitio público, consulta de proyectos, cotizador, autenticación administrativa, panel de obras e inducciones SST para responsables y trabajadores.

## Tecnologías

- React 18 y React DOM.
- Vite 8.
- Tailwind CSS 3 y estilos CSS propios.
- Supabase Auth para identidad.
- Cloudflare Turnstile para verificación anti-bot.
- Vitest y Testing Library.
- Vercel para el despliegue web.

## Requisitos

- Node.js 20 o superior.
- npm 10 o superior.
- API de G&G disponible localmente o en un entorno remoto.
- Proyecto de Supabase con autenticación por correo habilitada.
- Widget de Cloudflare Turnstile para probar el acceso protegido.

## Inicio rápido

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

La aplicación queda disponible normalmente en `http://localhost:5173`. Configura antes las variables descritas en [Configuración y despliegue](docs/configuracion-y-despliegue.md).

## Scripts

| Comando | Propósito |
| --- | --- |
| `npm run dev` | Inicia Vite en modo desarrollo. |
| `npm run build` | Genera el artefacto de producción en `dist/`. |
| `npm run preview` | Sirve localmente el último build. |
| `npm test` | Ejecuta la suite automatizada una vez. |
| `npm run test:watch` | Ejecuta Vitest en modo interactivo. |
| `npm run lint` | Ejecuta ESLint sobre el proyecto. |

## Funcionalidades

- Sitio corporativo adaptable a escritorio y móvil.
- Catálogo de servicios, proyectos, riesgos laborales y controles SST.
- Formulario de contacto, newsletter y cotizador con vista previa/PDF.
- Consulta pública de avances mediante código privado de seguimiento.
- Autenticación con Supabase y sesión del backend verificada por Turnstile.
- Panel por roles para administrar obras, avances, hitos, fotos y documentos.
- Módulo de inducciones SST con QR compartido, PIN individual, cuestionario, evidencia fotográfica y revisión.
- Chat informativo con motor local y proveedor Gemini opcional, sujeto a consentimiento.

## Arquitectura y documentación

- [Arquitectura del frontend](docs/arquitectura.md)
- [Configuración local y despliegue](docs/configuracion-y-despliegue.md)
- [Integración con la API](docs/integracion-api.md)
- [Estrategia de calidad](docs/calidad.md)
- [Inventario de cookies y almacenamiento](docs/inventario-cookies.md)
- [Estado de auditoría del frontend](docs/auditoria-frontend.md)

La política de tratamiento de datos que muestra el portal se mantiene en `src/content/politicaDatos.md`. Cualquier cambio legal debe ser revisado por la organización antes de publicarse.

## Seguridad

- Ninguna variable `VITE_*` es secreta: Vite la incorpora al JavaScript público.
- No guardes contraseñas, claves privadas ni secretos de proveedores en el repositorio.
- Los tokens de Supabase se envían como `Authorization: Bearer <token>` únicamente a la API configurada.
- El token temporal de una inducción se mantiene limitado a la entrega del trabajador y se envía en `X-Induccion-Token`.
- Las fotografías y documentos privados se solicitan al backend; no se exponen como URLs públicas permanentes.

## Flujo de ramas

- `dev`: integración de cambios funcionales.
- `main`: rama estable del repositorio.
- `chore/despliegue-cloud`: rama conectada actualmente con el entorno productivo de Vercel.
- `feat/*`, `fix/*`, `chore/*`, `docs/*`: trabajo aislado por tipo de cambio.

Antes de integrar una rama:

```powershell
npm run lint
npm test
npm run build
```

## Repositorio relacionado

El backend Spring Boot es un repositorio independiente. Ambos proyectos deben usar el mismo proyecto de Supabase y versiones compatibles del contrato REST.
