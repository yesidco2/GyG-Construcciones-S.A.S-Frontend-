# Integración con la API

## Cliente HTTP

`src/services/api.js` expone `apiFetch`, el punto central para consumir Spring Boot. Esta capa establece la URL base, serializa solicitudes, adjunta autenticación cuando corresponde y normaliza errores. Los componentes no deben construir clientes HTTP alternativos sin una razón documentada.

## Áreas funcionales

| Área | Rutas principales |
| --- | --- |
| Contenido público | `GET /api/institucional`, `GET /api/datos-legales` |
| Contacto y newsletter | `POST /api/contacto`, `POST /api/newsletter` |
| Chat | `GET /api/chat/config`, `POST /api/chat` |
| Cotizador | `/api/cotizaciones/catalogo`, `/vista-previa`, `/pdf` |
| Seguimiento público | `POST /api/obras/seguimiento` y recursos asociados |
| Autenticación | `/api/auth/captcha/verify`, `/session`, `/me`, `/password-reset` |
| Panel de obras | `/api/panel/obras/**` |
| Perfil | `/api/panel/perfil/**` |
| Inducciones SST | `/api/panel/obras/{obra}/inducciones/**` y `/api/inducciones/{asignacion}/**` |
| Administración | `/api/admin/usuarios`, `/autorizados`, `/consultas-chat` |

El contrato detallado y los ejemplos de solicitudes se mantienen en la documentación del backend y en OpenAPI.

## Encabezados especiales

| Encabezado | Uso |
| --- | --- |
| `Authorization: Bearer …` | Identidad Supabase del personal autenticado. |
| `X-Captcha-Token` | Token Turnstile en formularios públicos que lo requieren. |
| `X-Induccion-Token` | Acceso temporal de un trabajador a su propia entrega. |
| `Content-Type: multipart/form-data` | Fotos, documentos y evidencias; el navegador define el boundary. |

## Manejo de errores

La interfaz debe tratar explícitamente:

- `400`: datos inválidos o flujo incompleto.
- `401`: credencial ausente o PIN incorrecto.
- `403`: rol insuficiente, sesión no verificada o token fuera de alcance.
- `404`: recurso inexistente o asignación cerrada en el flujo público.
- `409`: estado desactualizado o transición incompatible.
- `413`: archivo/cuerpo demasiado grande.
- `429`: límite de solicitudes; respetar `Retry-After` cuando exista.
- `503`: proveedor externo o estado de seguridad no disponible.

## Compatibilidad

Los cambios de DTO, rutas, roles o estados requieren actualización coordinada de ambos repositorios. Antes de integrar, ejecuta pruebas de frontend y backend y valida al menos un flujo real navegador → API → PostgreSQL.

