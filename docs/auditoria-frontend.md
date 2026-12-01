# Estado de auditoría del frontend

Documento vivo para registrar compatibilidad, riesgos y verificaciones del portal. No reemplaza el historial de Git ni un informe de seguridad independiente.

## Compatibilidad actual

| Área | Implementación vigente | Verificación esperada |
| --- | --- | --- |
| Identidad | Supabase Auth con correo y contraseña. | JWT emitido por el mismo proyecto configurado en Spring Boot. |
| Sesión reforzada | Turnstile y ticket de un solo uso del backend. | Hostname, acción `login`, expiración y vínculo con cliente. |
| Permisos | La UI adapta acciones por rol; la API toma la decisión final. | ADMIN, INGENIERO y accesos por obra. |
| Seguimiento | Código enviado por POST; no se incluye en URL. | Consulta válida, código rotado y límites de intentos. |
| Fotos/documentos | Lectura y carga autenticadas; seguimiento público con código. | Tipo, tamaño, autorización y deduplicación. |
| Inducciones | Panel autenticado y flujo independiente QR/PIN. | Aislamiento por trabajador, cierre y revisión. |
| Chat | Motor local o Gemini opcional con consentimiento. | Configuración, indisponibilidad y retención. |
| Privacidad | Consentimientos versionados y preferencias de cookies. | Coincidencia de versión frontend/backend. |

## Riesgos y controles permanentes

- Mantener sincronizados CORS, Supabase y hostnames Turnstile al cambiar dominios.
- No confiar en controles visuales como autorización.
- No almacenar PIN, códigos de seguimiento, respuestas o evidencias en URLs, analítica o logs.
- Conservar secretos de seguimiento e inducciones entre despliegues.
- Revisar tamaño del bundle y aplicar carga diferida cuando el crecimiento afecte la experiencia.
- Verificar periódicamente la política de datos y los proveedores externos.

## Evidencia mínima antes de liberar

- `npm run lint`, `npm test` y `npm run build` aprobados.
- Comprobación móvil y escritorio sin desbordamientos.
- Inicio de sesión real con Supabase y Turnstile.
- Operación autorizada y operación denegada por rol.
- Consulta pública válida e inválida.
- Flujo de inducción completo, incluida corrección.
- Revisión de consola y red para confirmar ausencia de datos sensibles.

La fecha, commit, entorno y resultado de cada liberación deben registrarse en el PR o informe de entrega correspondiente, no sobrescribirse en este archivo.
