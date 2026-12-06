import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Observable } from 'rxjs';
import { Bahia, EstadoBahia } from '../../core/models/api.models';
import { BahiaService } from '../../core/services/bahia.service';
import { aplicarErroresServidor } from '../../core/utils/errores';
import { EtiquetaPipe } from '../../shared/etiqueta.pipe';

export interface BahiaDialogData {
  /** Si viene, el dialogo edita; si no, crea una nueva. */
  bahia?: Bahia;
}

/** Formulario de alta/edicion de una bahia de trabajo. */
@Component({
  selector: 'app-bahia-form-dialog',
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
    <h2 mat-dialog-title>{{ edicion ? 'Editar bahía' : 'Nueva bahía' }}</h2>
    <form [formGroup]="form" (ngSubmit)="guardar()" novalidate>
      <mat-dialog-content class="columna-campos">
        <mat-form-field appearance="outline">
          <mat-label>Nombre de la bahía</mat-label>
          <input matInput formControlName="nombreBahia" placeholder="Bahia 5" />
          @if (form.controls.nombreBahia.hasError('required')) {
            <mat-error>El nombre es obligatorio</mat-error>
          } @else if (form.controls.nombreBahia.hasError('servidor')) {
            <mat-error>{{ form.controls.nombreBahia.getError('servidor') }}</mat-error>
          }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Estado</mat-label>
          <mat-select formControlName="estado">
            @for (estado of estados; track estado) {
              <mat-option [value]="estado">{{ estado | etiqueta }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button matButton type="button" mat-dialog-close>Cancelar</button>
        <button matButton="filled" type="submit" [disabled]="guardando()">Guardar</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class BahiaFormDialog {
  private readonly data = inject<BahiaDialogData>(MAT_DIALOG_DATA);
  private readonly ref = inject<MatDialogRef<BahiaFormDialog, Bahia>>(MatDialogRef);
  private readonly bahiaService = inject(BahiaService);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly edicion = this.data.bahia !== undefined;
  readonly estados: EstadoBahia[] = ['DISPONIBLE', 'OCUPADA', 'MANTENIMIENTO'];
  readonly guardando = signal(false);

  readonly form = this.fb.group({
    nombreBahia: [this.data.bahia?.nombreBahia ?? '', [Validators.required, Validators.maxLength(50)]],
    estado: this.fb.control<EstadoBahia>(this.data.bahia?.estado ?? 'DISPONIBLE'),
  });

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.guardando.set(true);
    const datos = this.form.getRawValue();
    const operacion: Observable<Bahia> = this.edicion
      ? this.bahiaService.actualizar(this.data.bahia!.idBahia, datos)
      : this.bahiaService.crear(datos);

    operacion.subscribe({
      next: (bahia) => this.ref.close(bahia),
      error: (error: unknown) => {
        this.guardando.set(false);
        aplicarErroresServidor(this.form, error);
      },
    });
  }
}