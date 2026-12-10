import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../../services/toas.service';

export const SILENT_ERROR = new HttpContextToken<boolean>(() => false);

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      // Ignora cualquier petición hacia auth/ (login, register, me, logout)
      const isAuthRequest = /(^|\/)auth\//.test(req.url);
      const isSilent = req.context.get(SILENT_ERROR);

      if (!isAuthRequest && !isSilent) {
        toast.error(extractErrorMessage(err));
      }

      // Sigue relanzando el error para que tus formularios de login/registro lo muestren en su div
      return throwError(() => err);
    })
  );
};

function extractErrorMessage(err: HttpErrorResponse): string {
  if (err.status === 0) {
    return 'No se pudo conectar con el servidor. Verifica tu conexión.';
  }

  // Soporta respuestas tipo FastAPI ({ detail: "..." }) o REST estándar ({ message: "..." })
  const backendMsg = err.error?.detail ?? err.error?.message;
  if (typeof backendMsg === 'string' && backendMsg.trim()) {
    return backendMsg;
  }

  switch (err.status) {
    case 401:
      return 'Tu sesión ha expirado. Inicia sesión nuevamente.';
    case 403:
      return 'No tienes permisos para realizar esta acción.';
    case 404:
      return 'El recurso solicitado no existe.';
    case 500:
      return 'Error interno del servidor. Intenta más tarde.';
    default:
      return `Error inesperado (${err.status}).`;
  }
}