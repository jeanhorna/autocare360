import { FormControl, FormGroup } from '@angular/forms';
import { coincidenValidator, contrasenaSeguraValidator, normalizarPlaca, placaValidator } from './validadores';

describe('Validadores', () => {
  it('normaliza placas igual que la API', () => {
    expect(normalizarPlaca(' abc 123 ')).toBe('ABC-123');
    expect(normalizarPlaca('a1b-234')).toBe('A1B-234');
  });

  it('valida el formato de placa', () => {
    const validar = placaValidator();
    expect(validar(new FormControl('ABC-123'))).toBeNull();
    expect(validar(new FormControl('abc123'))).toBeNull();
    expect(validar(new FormControl('AB-12'))).toEqual({ placa: true });
  });

  it('exige una contrasena con letras y numeros', () => {
    const validar = contrasenaSeguraValidator();
    expect(validar(new FormControl('Clave1234'))).toBeNull();
    expect(validar(new FormControl('solotexto'))).toEqual({ contrasenaDebil: true });
    expect(validar(new FormControl('123'))).toEqual({ contrasenaDebil: true });
  });

  it('detecta contrasenas que no coinciden', () => {
    const grupo = new FormGroup(
      { contrasena: new FormControl('Clave1234'), confirmar: new FormControl('Otra1234') },
      { validators: coincidenValidator('contrasena', 'confirmar') },
    );
    expect(grupo.hasError('noCoinciden')).toBe(true);

    grupo.controls.confirmar.setValue('Clave1234');
    expect(grupo.hasError('noCoinciden')).toBe(false);
  });
});