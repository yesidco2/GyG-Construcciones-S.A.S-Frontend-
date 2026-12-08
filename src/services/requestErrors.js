const statusMessages = new Map([
  [400, 'Revisa los datos ingresados e inténtalo de nuevo.'],
  [401, 'Tu sesión venció. Vuelve a iniciar sesión.'],
  [403, 'Tu cuenta no tiene permiso para realizar esta acción.'],
  [404, 'El recurso solicitado no existe o dejó de estar disponible.'],
  [409, 'Actualiza la página y vuelve a intentarlo.'],
  [413, 'El archivo supera el tamaño permitido.'],
  [422, 'Revisa los datos ingresados e inténtalo de nuevo.'],
]);

export class UserInputError extends Error {}

export function describeRequestError(error, fallback = 'No se pudo completar la solicitud. Inténtalo de nuevo.') {
  if (error instanceof UserInputError) return error.message;
  if (error?.name === 'TimeoutError') return 'La solicitud tardó demasiado. Inténtalo de nuevo.';
  if (error?.status === 429) {
    return Number.isFinite(error.retryAfter) && error.retryAfter > 0
      ? `Demasiadas solicitudes. Espera ${error.retryAfter} segundos antes de reintentar.`
      : 'Demasiadas solicitudes. Espera antes de volver a intentarlo.';
  }
  return statusMessages.get(error?.status) ?? fallback;
}
