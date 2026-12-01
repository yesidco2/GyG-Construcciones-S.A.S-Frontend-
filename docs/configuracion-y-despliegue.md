# Configuración y despliegue del frontend

## Variables de entorno

| Variable | Requerida | Descripción |
| --- | --- | --- |
| `VITE_API_URL` | Sí | URL base HTTPS de la API, sin `/` final. En local puede ser `http://localhost:8080`. |
| `VITE_SUPABASE_URL` | Sí | URL pública del proyecto de Supabase. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Sí | Clave publicable/anon del proyecto. No es una clave de servicio. |
| `VITE_CAPTCHA_SITE_KEY` | Sí | Site key pública del widget Turnstile. |
| `VITE_PRIVACY_POLICY_URL` | No | Ruta de la política; por defecto `#politica-datos`. |
| `VITE_PRIVACY_POLICY_VERSION` | Sí | Versión de consentimiento enviada a la API. |
| `VITE_PRIVACY_POLICY_EFFECTIVE_DATE` | Sí | Fecha de vigencia en formato `AAAA-MM-DD`. |
| `VITE_COOKIE_POLICY_VERSION` | Sí | Versión usada para invalidar preferencias antiguas. |

Usa `.env.example` para desarrollo y `.env.production.example` como referencia de producción. Los archivos `.env` reales están ignorados por Git.

## Desarrollo local

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

El backend debe aceptar `http://localhost:5173` en CORS y Turnstile debe autorizar `localhost` y `127.0.0.1`.

## Build

```powershell
npm run build
npm run preview
```

El build valida que `VITE_API_URL` exista y use HTTPS fuera de localhost. Vite genera `dist/`, sustituye los orígenes permitidos en la CSP y copia los recursos públicos.

## Vercel

El repositorio contiene `vercel.json` con el framework, directorio de salida y encabezados de seguridad. En Vercel configura las variables anteriores para los entornos necesarios. El valor `VERCEL=1`, provisto por la plataforma, hace que Vite use `/` como ruta base; fuera de Vercel conserva `/GG-WEB/` para el alojamiento histórico en subdirectorio.

Flujo actual:

- Los pushes a ramas no productivas generan despliegues de vista previa.
- `chore/despliegue-cloud` genera el despliegue productivo actual.
- El dominio público vigente es `https://gyg-construcciones-web.vercel.app`.

## Configuración coordinada

Al cambiar el dominio del frontend también se deben actualizar:

1. `APP_CORS_ALLOWED_ORIGINS` en el backend.
2. `APP_CAPTCHA_EXPECTED_HOSTNAMES` en el backend.
3. Los hostnames autorizados del widget Turnstile.
4. Site URL y Redirect URLs en Supabase Auth.

Los enlaces de correo de Supabase deben regresar a las rutas del portal:

```text
{{ .SiteURL }}?token_hash={{ .TokenHash }}#verify-email
{{ .SiteURL }}?token_hash={{ .TokenHash }}#reset-password
```

## Diagnóstico

- **CORS:** confirma que el origen coincide exactamente, incluido protocolo y sin ruta.
- **Turnstile:** revisa site key, hostname y CSP; los códigos `300*` suelen indicar un fallo temporal del desafío.
- **Autenticación:** verifica que frontend y backend apunten al mismo proyecto Supabase.
- **Favicon o recursos antiguos:** usa recarga forzada; los navegadores mantienen una caché especialmente persistente para favicons.
- **API inaccesible:** revisa `VITE_API_URL`, estado de Render y HTTPS.

