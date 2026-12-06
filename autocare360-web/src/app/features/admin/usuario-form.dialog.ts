import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Rol, Usuario } from '../../core/models/api.models';
import { UsuarioService } from '../../core/services/usuario.service';
import { aplicarErroresServidor } from '../../core/utils/errores';
import { EtiquetaPipe } from '../../shared/etiqueta.pipe';
import { PATRON_TELEFONO, contrasenaSeguraValidator } from '../../shared/validadores';

/** Alta de usuarios por el administrador (por ejemplo, recepcionistas). */
@Component({
  selector: 'app-usuario-form-dialog',
  imports: [
    ReactiveFormsModule,
    EtiquetaPipe,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>Nuevo usuario</h2>
    <form [formGroup]="form" (ngSubmit)="guardar()" novalidate>
      <mat-dialog-content class="columna-campos">
        <div class="fila-campos">
          <mat-form-field appearance="outline">
            <mat-label>Nombre</mat-label>
            <input matInput formControlName="nombre" />
            @if (form.controls.nombre.invalid) {
              <mat-error>El nombre es obligatorio</mat-error>
            }
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Apellido</mat-label>
            <input matInput formControlName="apellido" />
            @if (form.controls.apellido.invalid) {
              <mat-error>El apellido es obligatorio</mat-error>
            }
          </mat-form-field>
        </div>
        <div class="fila-campos">
          <mat-form-field appearance="outline">
            <mat-label>Correo electrónico</mat-label>
            <input matInput type="email" formControlName="correo" />
            @if (form.controls.correo.hasError('required')) {
              <mat-error>El correo es obligatorio</mat-error>
            } @else if (form.controls.correo.hasError('email')) {
              <mat-error>Formato de correo inválido</mat-error>
            } @else if (form.controls.correo.hasError('servidor')) {
              <mat-error>{{ form.controls.correo.getError('servidor') }}</mat-error>
            }
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Teléfono (opcional)</mat-label>
            <input matInput formControlName="telefono" />
            @if (form.controls.telefono.invalid) {
              <mat-error>Solo números, espacios, + y -</mat-error>
            }
          </mat-form-field>
        </div>
        <div class="fila-campos">
          <mat-form-field appearance="outline">
            <mat-label>Contraseña inicial</mat-label>
            <input matInput type="password" formControlName="contrasena" autocomplete="new-password" />
            <mat-hint>Mínimo 8 caracteres, con letras y números</mat-hint>
            @if (form.controls.contrasena.invalid) {
              <mat-error>Mínimo 8 caracteres, con letras y números</mat-error>
            }
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Rol</mat-label>
            <mat-select formControlName="rol">
              @for (rol of roles; track rol) {
                <mat-option [value]="rol">{{ rol | etiqueta }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button matButton type="button" mat-dialog-close>Cancelar</button>
        <button matButton="filled" type="submit" [disabled]="guardando()">Crear usuario</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class UsuarioFormDialog {
  private readonly ref = inject<MatDialogRef<UsuarioFormDialog, Usuario>>(MatDialogRef);
  private readonly usuarioService = inject(UsuarioService);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly roles: Rol[] = ['RECEPCIONISTA', 'ADMINISTRADOR', 'CLIENTE'];
  readonly guardando = signal(false);

  readonly form = this.fb.group({
    nombre: ['', [Validators.required, Validators.maxLength(50)]],
    apellido: ['', [Validators.required, Validators.maxLength(50)]],
    correo: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    telefono: ['', [Validators.maxLength(20), Validators.pattern(PATRON_TELEFONO)]],
    contrasena: ['', [Validators.required, contrasenaSeguraValidator()]],
    rol: this.fb.control<Rol>('RECEPCIONISTA'),
  });

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.guardando.set(true);
    const { telefono, ...resto } = this.form.getRawValue();

    this.usuarioService.crear({ ...resto, telefono: telefono || null }).subscribe({
      next: (usuario) => this.ref.close(usuario),
      error: (error: unknown) => {
        this.guardando.set(false);
        aplicarErroresServidor(this.form, error);
      },
    });
  }
}