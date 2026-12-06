import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Observable } from 'rxjs';
import { Servicio, ServicioRequest } from '../../core/models/api.models';
import { ServicioService } from '../../core/services/servicio.service';
import { aplicarErroresServidor } from '../../core/utils/errores';

export interface ServicioDialogData {
  /** Si viene, el dialogo edita; si no, crea uno nuevo. */
  servicio?: Servicio;
}

/** Formulario de alta/edicion de un servicio del catalogo. */
@Component({
  selector: 'app-servicio-form-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ edicion ? 'Editar servicio' : 'Nuevo servicio' }}</h2>
    <form [formGroup]="form" (ngSubmit)="guardar()" novalidate>
      <mat-dialog-content class="columna-campos">
        <mat-form-field appearance="outline">
          <mat-label>Nombre del servicio</mat-label>
          <input matInput formControlName="nombreServicio" />
          @if (form.controls.nombreServicio.hasError('required')) {
            <mat-error>El nombre es obligatorio</mat-error>
          } @else if (form.controls.nombreServicio.hasError('servidor')) {
            <mat-error>{{ form.controls.nombreServicio.getError('servidor') }}</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Descripción</mat-label>
          <textarea matInput rows="3" formControlName="descripcion"></textarea>
          <mat-hint align="end">{{ form.controls.descripcion.value.length }}/255</mat-hint>
          @if (form.controls.descripcion.hasError('maxlength')) {
            <mat-error>Máximo 255 caracteres</mat-error>
          }
        </mat-form-field>

        <div class="fila-campos">
          <mat-form-field appearance="outline">
            <mat-label>Costo estimado</mat-label>
            <span matTextPrefix>S/&nbsp;</span>
            <input matInput type="number" step="0.10" formControlName="costoEstimado" />
            @if (form.controls.costoEstimado.invalid) {
              <mat-error>Ingresa un costo mayor o igual a 0</mat-error>
            }
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Duración estimada</mat-label>
            <input matInput type="number" formControlName="duracionEstimadaMin" />
            <span matTextSuffix>min</span>
            @if (form.controls.duracionEstimadaMin.invalid) {
              <mat-error>Entre 1 y 600 minutos</mat-error>
            }
          </mat-form-field>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button matButton type="button" mat-dialog-close>Cancelar</button>
        <button matButton="filled" type="submit" [disabled]="guardando()">Guardar</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class ServicioFormDialog {
  private readonly data = inject<ServicioDialogData>(MAT_DIALOG_DATA);
  private readonly ref = inject<MatDialogRef<ServicioFormDialog, Servicio>>(MatDialogRef);
  private readonly servicioService = inject(ServicioService);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly edicion = this.data.servicio !== undefined;
  readonly guardando = signal(false);

  readonly form = this.fb.group({
    nombreServicio: [this.data.servicio?.nombreServicio ?? '', [Validators.required, Validators.maxLength(100)]],
    descripcion: [this.data.servicio?.descripcion ?? '', Validators.maxLength(255)],
    costoEstimado: [this.data.servicio?.costoEstimado ?? 0, [Validators.required, Validators.min(0)]],
    duracionEstimadaMin: [
      this.data.servicio?.duracionEstimadaMin ?? 60,
      [Validators.required, Validators.min(1), Validators.max(600)],
    ],
  });

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.guardando.set(true);
    const valores = this.form.getRawValue();
    const datos: ServicioRequest = { ...valores, descripcion: valores.descripcion.trim() || null };

    const operacion: Observable<Servicio> = this.edicion
      ? this.servicioService.actualizar(this.data.servicio!.idServicio, datos)
      : this.servicioService.crear(datos);

    operacion.subscribe({
      next: (servicio) => this.ref.close(servicio),
      error: (error: unknown) => {
        this.guardando.set(false);
        aplicarErroresServidor(this.form, error);
      },
    });
  }
}