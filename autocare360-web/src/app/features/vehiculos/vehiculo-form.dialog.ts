import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Observable } from 'rxjs';
import { Vehiculo } from '../../core/models/api.models';
import { VehiculoService } from '../../core/services/vehiculo.service';
import { aplicarErroresServidor } from '../../core/utils/errores';
import { placaValidator } from '../../shared/validadores';

export interface VehiculoDialogData {
  /** Si viene, el dialogo edita; si no, registra uno nuevo. */
  vehiculo?: Vehiculo;
}

/** Formulario de registro/edicion de vehiculo (valida formato de placa y datos tecnicos). */
@Component({
  selector: 'app-vehiculo-form-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ edicion ? 'Editar vehículo' : 'Registrar vehículo' }}</h2>
    <form [formGroup]="form" (ngSubmit)="guardar()" novalidate>
      <mat-dialog-content class="columna-campos">
        <mat-form-field appearance="outline">
          <mat-label>Placa</mat-label>
          <input matInput formControlName="placa" placeholder="ABC-123" class="mayusculas" />
          @if (form.controls.placa.hasError('required')) {
            <mat-error>La placa es obligatoria</mat-error>
          } @else if (form.controls.placa.hasError('placa')) {
            <mat-error>Formato de placa inválido (ej. ABC-123)</mat-error>
          } @else if (form.controls.placa.hasError('servidor')) {
            <mat-error>{{ form.controls.placa.getError('servidor') }}</mat-error>
          }
        </mat-form-field>
        <div class="fila-campos">
          <mat-form-field appearance="outline">
            <mat-label>Marca</mat-label>
            <input matInput formControlName="marca" />
            @if (form.controls.marca.invalid) {
              <mat-error>La marca es obligatoria</mat-error>
            }
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Modelo</mat-label>
            <input matInput formControlName="modelo" />
            @if (form.controls.modelo.invalid) {
              <mat-error>El modelo es obligatorio</mat-error>
            }
          </mat-form-field>
        </div>
        <div class="fila-campos">
          <mat-form-field appearance="outline">
            <mat-label>Año</mat-label>
            <input matInput type="number" formControlName="anio" />
            @if (form.controls.anio.invalid) {
              <mat-error>Año entre 1950 y {{ anioMaximo }}</mat-error>
            }
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Kilometraje</mat-label>
            <input matInput type="number" formControlName="kilometraje" />
            <span matTextSuffix>km</span>
            @if (form.controls.kilometraje.invalid) {
              <mat-error>No puede ser negativo</mat-error>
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
export class VehiculoFormDialog {
  private readonly data = inject<VehiculoDialogData>(MAT_DIALOG_DATA);
  private readonly ref = inject<MatDialogRef<VehiculoFormDialog, Vehiculo>>(MatDialogRef);
  private readonly vehiculoService = inject(VehiculoService);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly edicion = this.data.vehiculo !== undefined;
  readonly anioMaximo = new Date().getFullYear() + 1;
  readonly guardando = signal(false);

  readonly form = this.fb.group({
    placa: [{ value: this.data.vehiculo?.placa ?? '', disabled: this.edicion }, [Validators.required, placaValidator()]],
    marca: [this.data.vehiculo?.marca ?? '', [Validators.required, Validators.maxLength(50)]],
    modelo: [this.data.vehiculo?.modelo ?? '', [Validators.required, Validators.maxLength(50)]],
    anio: [
      this.data.vehiculo?.anio ?? new Date().getFullYear(),
      [Validators.required, Validators.min(1950), Validators.max(this.anioMaximo)],
    ],
    kilometraje: [this.data.vehiculo?.kilometraje ?? 0, [Validators.required, Validators.min(0)]],
  });

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.guardando.set(true);
    const { placa, ...datos } = this.form.getRawValue();
    const operacion: Observable<Vehiculo> = this.edicion
      ? this.vehiculoService.actualizar(this.data.vehiculo!.placa, datos)
      : this.vehiculoService.registrar({ placa, ...datos });

    operacion.subscribe({
      next: (vehiculo) => this.ref.close(vehiculo),
      error: (error: unknown) => {
        this.guardando.set(false);
        aplicarErroresServidor(this.form, error);
      },
    });
  }
}