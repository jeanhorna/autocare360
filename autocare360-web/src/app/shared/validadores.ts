import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Mismos patrones que valida la API (Bean Validation). */
export const PATRON_PLACA = /^\s*[A-Za-z0-9]{3}[-\s]?[A-Za-z0-9]{3}\s*$/;
export const PATRON_CONTRASENA = /^(?=.*[A-Za-z])(?=.*\d).{8,72}$/;
export const PATRON_TELEFONO = /^[0-9+\- ]*$/;

/** Placa peruana: ABC-123, A1B-234, abc123... */
export function placaValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null =>
    !control.value || PATRON_PLACA.test(control.value) ? null : { placa: true };
}

/** Minimo 8 caracteres con letras y numeros. */
export function contrasenaSeguraValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null =>
    !control.value || PATRON_CONTRASENA.test(control.value) ? null : { contrasenaDebil: true };
}

/** Validador de grupo: dos campos deben coincidir (contrasena y confirmacion). */
export function coincidenValidator(campo: string, confirmacion: string): ValidatorFn {
  return (grupo: AbstractControl): ValidationErrors | null => {
    const valor = grupo.get(campo)?.value;
    const repetido = grupo.get(confirmacion)?.value;
    return !repetido || valor === repetido ? null : { noCoinciden: true };
  };
}

/** ' abc 123 ' -> 'ABC-123' (igual que PlacaUtils en la API). */
export function normalizarPlaca(placa: string): string {
  const limpia = placa.replace(/[\s-]/g, '').toUpperCase();
  return limpia.length === 6 ? `${limpia.substring(0, 3)}-${limpia.substring(3)}` : limpia;
}