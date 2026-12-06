import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { RouterLink } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { Cita } from '../../core/models/api.models';
import { CitaService } from '../../core/services/cita.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { confirmar } from '../../shared/confirmar.dialog';
import { esCitaActiva } from '../../shared/estados';
import { EtiquetaPipe } from '../../shared/etiqueta.pipe';

/** Historial de citas del cliente: proximas e historial. */
@Component({
  selector: 'app-mis-citas-page',
  imports: [RouterLink, DatePipe, NgTemplateOutlet, EtiquetaPipe, MatTabsModule, MatCardModule, MatButtonModule, MatIconModule, MatProgressBarModule],
  templateUrl: './mis-citas.page.html',
})
export class MisCitasPage {
  private readonly citaService = inject(CitaService);
  private readonly notificacion = inject(NotificacionService);
  private readonly dialog = inject(MatDialog);

  readonly citas = signal<Cita[]>([]);
  readonly cargando = signal(true);

  readonly proximas = computed(() =>
    this.citas()
      .filter((cita) => esCitaActiva(cita.estadoCita))
      .sort((a, b) => a.fechaHoraProgramada.localeCompare(b.fechaHoraProgramada)),
  );
  readonly historial = computed(() => this.citas().filter((cita) => !esCitaActiva(cita.estadoCita)));

  readonly esCitaActiva = esCitaActiva;

  constructor() {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.citaService.misCitas().subscribe({
      next: (citas) => {
        this.citas.set(citas);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  cancelar(cita: Cita): void {
    confirmar(this.dialog, {
      titulo: 'Cancelar cita',
      mensaje: `¿Deseas cancelar la cita ${cita.codigoCita}? El horario quedará libre para otros clientes.`,
      textoConfirmar: 'Cancelar cita',
    })
      .pipe(
        filter(Boolean),
        switchMap(() => this.citaService.cancelar(cita.idCita)),
      )
      .subscribe({
        next: () => {
          this.notificacion.exito(`Cita ${cita.codigoCita} cancelada`);
          this.cargar();
        },
        error: () => undefined,
      });
  }
}