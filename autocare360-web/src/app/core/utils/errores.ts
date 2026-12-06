import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, FormGroup } from '@angular/forms';
import { ApiError } from '../models/api.models';

/** Extrae el ApiError del backend de una respuesta HTTP fallida (o null si no tiene ese formato). */
export function extraerApiError(error: unknown): ApiError | null {
  if (error instanceof HttpErrorResponse && error.error && typeof error.error === 'object' && 'codigo' in error.error) {
    return error.error as ApiError;
  }
  return null;
}

/** Mensaje legible para el usuario a partir de cualquier error HTTP. */
export function mensajeDeError(error: unknown): string {
  if (error instanceof HttpErrorResponse && error.status === 0) {
    return 'No se pudo conectar con el servidor. Verifique que la API esté en ejecución.';
  }
  return extraerApiError(error)?.mensaje ?? 'Ocurrió un error inesperado. Intente nuevamente.';
}

/** Marca en el formulario los errores de validacion por campo devueltos por la API (VAL-001). */
export function aplicarErroresServidor(form: FormGroup, error: unknown): void {
  const errores = extraerApiError(error)?.errores;
  if (!errores) {
    return;
  }
  for (const [campo, mensaje] of Object.entries(errores)) {
    const control: AbstractControl | null = form.get(campo);
    if (control) {
      control.setErrors({ ...(control.errors ?? {}), servidor: mensaje });
      control.markAsTouched();
    }
  }
}