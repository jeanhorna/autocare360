import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { filter, switchMap } from 'rxjs';
import { Servicio } from '../../core/models/api.models';
import { NotificacionService } from '../../core/services/notificacion.service';
import { ServicioService } from '../../core/services/servicio.service';
import { confirmar } from '../../shared/confirmar.dialog';
import { ServicioDialogData, ServicioFormDialog } from './servicio-form.dialog';

/** Administracion del catalogo de servicios (solo ADMINISTRADOR). */
@Component({
  selector: 'app-servicios-admin-page',
  imports: [CurrencyPipe, MatTableModule, MatButtonModule, MatIconModule, MatTooltipModule, MatProgressBarModule],
  template: `
    <section class="pagina">
      <header class="encabezado-pagina">
        <div>
          <h1>Servicios</h1>
          <p>Catálogo de mantenimientos, costos y tiempos estimados</p>
        </div>
        <button matButton="filled" (click)="abrirFormulario()">
          <mat-icon>add</mat-icon>
          Nuevo servicio
        </button>
      </header>

      @if (cargando()) {
        <mat-progress-bar mode="indeterminate" />
      }

      <div class="tabla-contenedor">
        <table mat-table [dataSource]="servicios()">
          <ng-container matColumnDef="nombre">
            <th mat-header-cell *matHeaderCellDef>Servicio</th>
            <td mat-cell *matCellDef="let servicio">
              <strong>{{ servicio.nombreServicio }}</strong><br />
              <small>{{ servicio.descripcion }}</small>
            </td>
          </ng-container>
          <ng-container matColumnDef="duracion">
            <th mat-header-cell *matHeaderCellDef>Duración</th>
            <td mat-cell *matCellDef="let servicio">{{ servicio.duracionEstimadaMin }} min</td>
          </ng-container>
          <ng-container matColumnDef="costo">
            <th mat-header-cell *matHeaderCellDef>Costo estimado</th>
            <td mat-cell *matCellDef="let servicio">{{ servicio.costoEstimado | currency: 'PEN' : 'S/ ' }}</td>
          </ng-container>
          <ng-container matColumnDef="acciones">
            <th mat-header-cell *matHeaderCellDef>Acciones</th>
            <td mat-cell *matCellDef="let servicio">
              <button matIconButton matTooltip="Editar" aria-label="Editar" (click)="abrirFormulario(servicio)">
                <mat-icon>edit</mat-icon>
              </button>
              <button matIconButton matTooltip="Eliminar" aria-label="Eliminar" (click)="eliminar(servicio)">
                <mat-icon>delete</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="columnas"></tr>
          <tr mat-row *matRowDef="let fila; columns: columnas"></tr>
        </table>
      </div>
    </section>
  `,
})
export class ServiciosAdminPage {
  private readonly servicioService = inject(ServicioService);
  private readonly notificacion = inject(NotificacionService);
  private readonly dialog = inject(MatDialog);

  readonly columnas = ['nombre', 'duracion', 'costo', 'acciones'];
  readonly servicios = signal<Servicio[]>([]);
  readonly cargando = signal(true);

  constructor() {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.servicioService.listar().subscribe({
      next: (servicios) => {
        this.servicios.set(servicios);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  abrirFormulario(servicio?: Servicio): void {
    this.dialog
      .open<ServicioFormDialog, ServicioDialogData, Servicio>(ServicioFormDialog, { data: { servicio }, width: '560px' })
      .afterClosed()
      .pipe(filter(Boolean))
      .subscribe((guardado) => {
        this.notificacion.exito(`Servicio "${guardado.nombreServicio}" guardado`);
        this.cargar();
      });
  }

  eliminar(servicio: Servicio): void {
    confirmar(this.dialog, {
      titulo: 'Eliminar servicio',
      mensaje: `¿Eliminar "${servicio.nombreServicio}"? Si tiene citas registradas no podrá eliminarse.`,
      textoConfirmar: 'Eliminar',
    })
      .pipe(
        filter(Boolean),
        switchMap(() => this.servicioService.eliminar(servicio.idServicio)),
      )
      .subscribe({
        next: () => {
          this.notificacion.exito(`Servicio "${servicio.nombreServicio}" eliminado`);
          this.cargar();
        },
        error: () => undefined,
      });
  }
}