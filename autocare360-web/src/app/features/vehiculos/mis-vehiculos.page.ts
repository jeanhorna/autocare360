import { DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { Vehiculo } from '../../core/models/api.models';
import { NotificacionService } from '../../core/services/notificacion.service';
import { VehiculoService } from '../../core/services/vehiculo.service';
import { confirmar } from '../../shared/confirmar.dialog';
import { VehiculoDialogData, VehiculoFormDialog } from './vehiculo-form.dialog';

/** RF-02: el cliente registra, actualiza o da de baja sus vehiculos. */
@Component({
  selector: 'app-mis-vehiculos-page',
  imports: [RouterLink, DecimalPipe, MatCardModule, MatButtonModule, MatIconModule, MatProgressBarModule],
  templateUrl: './mis-vehiculos.page.html',
})
export class MisVehiculosPage {
  private readonly vehiculoService = inject(VehiculoService);
  private readonly notificacion = inject(NotificacionService);
  private readonly dialog = inject(MatDialog);

  readonly vehiculos = signal<Vehiculo[]>([]);
  readonly cargando = signal(true);

  constructor() {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.vehiculoService.misVehiculos().subscribe({
      next: (vehiculos) => {
        this.vehiculos.set(vehiculos);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  abrirFormulario(vehiculo?: Vehiculo): void {
    this.dialog
      .open<VehiculoFormDialog, VehiculoDialogData, Vehiculo>(VehiculoFormDialog, {
        data: { vehiculo },
        width: '560px',
      })
      .afterClosed()
      .subscribe((guardado) => {
        if (guardado) {
          this.notificacion.exito(`Vehículo ${guardado.placa} guardado correctamente`);
          this.cargar();
        }
      });
  }

  darDeBaja(vehiculo: Vehiculo): void {
    confirmar(this.dialog, {
      titulo: 'Dar de baja vehículo',
      mensaje: `¿Deseas dar de baja el vehículo ${vehiculo.placa}? Su historial de citas se conservará.`,
      textoConfirmar: 'Dar de baja',
    })
      .pipe(
        filter(Boolean),
        switchMap(() => this.vehiculoService.darDeBaja(vehiculo.placa)),
      )
      .subscribe({
        next: () => {
          this.notificacion.exito(`Vehículo ${vehiculo.placa} dado de baja`);
          this.cargar();
        },
        error: () => undefined,
      });
  }
}