# Calidad y verificación del frontend

## Comprobaciones automáticas

```powershell
npm run lint
npm test
npm run build
```

- ESLint revisa JavaScript y JSX.
- Vitest y Testing Library cubren componentes, servicios, navegación, privacidad, autenticación, obras e inducciones.
- El build detecta errores de importación, configuración y generación del artefacto.

## Criterios de revisión manual

1. Navegación pública y enlaces del pie de página.
2. Diseño sin desbordamiento horizontal en 320–430 px.
3. Formulario de contacto y cotizador.
4. Turnstile en un hostname autorizado.
5. Inicio/cierre de sesión y recuperación con Supabase.
6. Acceso al panel según rol.
7. Consulta por código de seguimiento.
8. Carga y lectura privada de fotos/documentos.
9. Flujo completo de inducción: creación, PIN, cuestionario, evidencia, devolución y reenvío.
10. Estados de carga, vacíos, errores y límites de frecuencia.

## Pruebas contra servicios reales

Las pruebas automatizadas usan dobles de red y no sustituyen una verificación integrada. Para una liberación, registra por separado:

- Casos cubiertos automáticamente.
- Casos ejecutados en navegador contra el backend desplegado.
- Servicios externos probados: Supabase, Turnstile, correo, Render y Gemini cuando esté habilitado.
- Pendientes y riesgos aceptados.

## Convenciones

- Mantener componentes con responsabilidad acotada.
- Reutilizar `apiFetch` y utilidades existentes.
- Evitar datos personales o tokens en logs.
- Añadir prueba de regresión para cada corrección relevante.
- Usar commits convencionales: `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`.

