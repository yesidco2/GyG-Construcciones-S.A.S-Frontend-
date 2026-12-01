# Arquitectura del frontend

## Visión general

El frontend es una SPA construida con React y Vite. La navegación usa fragmentos de URL (`#ruta`) para mantener compatibilidad con alojamiento estático. `src/App.jsx` resuelve la vista activa y `src/components/AppShell.jsx` compone las secciones públicas.

```text
Navegador
├── sitio público y cotizador
├── consulta de seguimiento
├── portal autenticado SST
└── acceso de trabajador por QR/PIN
        │
        ├── Supabase Auth (identidad del personal)
        ├── Cloudflare Turnstile (verificación de seguridad)
        └── API Spring Boot (reglas, permisos y persistencia)
```

## Organización del código

| Ruta | Responsabilidad |
| --- | --- |
| `src/pages/` | Vistas completas asociadas a una ruta. |
| `src/components/` | Secciones, elementos reutilizables y componentes de dominio. |
| `src/components/dashboard/` | Panel de obras, perfil e inducciones SST. |
| `src/components/auth/` | Interfaz de acceso, recuperación y CAPTCHA. |
| `src/services/` | Integración con la API y Supabase. |
| `src/content/` | Contenido editorial y catálogos locales. |
| `src/config/` | Configuración pública de privacidad, cookies y CAPTCHA. |
| `src/utils/` | Utilidades de rutas, sesión e imágenes. |
| `src/test/` | Pruebas unitarias y de integración de componentes. |

## Autenticación administrativa

1. Supabase autentica correo y contraseña en el navegador.
2. Turnstile produce un token para la acción `login`.
3. `POST /api/auth/captcha/verify` intercambia el token por un ticket de un solo uso.
4. `POST /api/auth/session`, con el JWT de Supabase, crea la sesión verificada del backend.
5. `GET /api/auth/me` devuelve el perfil y rol efectivo.
6. `apiFetch` agrega el Bearer y maneja respuestas de autenticación de forma centralizada.

El frontend nunca decide los permisos definitivos. La API vuelve a verificar el rol y la asignación de obra en cada operación protegida.

## Acceso de trabajadores a inducciones

El trabajador no crea una cuenta de Supabase. Abre el enlace compartido, selecciona su nombre e ingresa su PIN. La API devuelve un token temporal limitado a una sola asignación y persona. Ese token se conserva en memoria y se envía mediante `X-Induccion-Token` al consultar material, responder, adjuntar evidencia o reenviar una corrección.

## Estado y datos

- El contenido editorial se mantiene en módulos JavaScript o Markdown versionados.
- Las obras, perfiles, documentos, fotos, cotizaciones e inducciones se obtienen desde la API.
- El historial breve del chat usa `sessionStorage`.
- Las preferencias de cookies se guardan según `src/config/cookies.js`.
- Supabase administra la persistencia de la sesión de identidad.

## Diseño adaptable y accesibilidad

Los estilos combinan utilidades Tailwind con hojas CSS por dominio. Las vistas deben verificarse al menos en 320, 360, 390 y 430 px, además de escritorio. Los controles interactivos deben conservar etiqueta accesible, foco visible, tamaño táctil suficiente y contraste compatible con la identidad visual.

## Decisiones de seguridad

- CSP generada durante el build y encabezados adicionales en `vercel.json`.
- Validación de URL antes de mostrar imágenes externas.
- Preparación y compresión de fotos antes de cargar cuando aplica.
- Ausencia de secretos en el bundle.
- Evidencias privadas recuperadas como blobs autenticados.
- Política explícita de consentimiento para contacto, newsletter y Gemini.

