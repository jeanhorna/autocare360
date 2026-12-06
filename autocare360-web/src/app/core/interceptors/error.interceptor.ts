import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { NotificacionService } from '../services/notificacion.service';
import { mensajeDeError } from '../utils/errores';

/** Manejo centralizado de errores HTTP: muestra el mensaje de la API y cierra la sesion si el token expiro. */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const notificacion = inject(NotificacionService);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        const esLoginORegistro = req.url.includes('/auth/');
        if (error.status === 401 && !esLoginORegistro) {
          auth.cerrarSesion();
          notificacion.error('Su sesión expiró. Inicie sesión nuevamente.');
        } else {
          notificacion.error(mensajeDeError(error));
        }
      }
      return throwError(() => error);
    }),
  );
};