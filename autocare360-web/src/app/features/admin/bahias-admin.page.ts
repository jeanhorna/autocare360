import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { filter } from 'rxjs';
import { Bahia, EstadoBahia } from '../../core/models/api.models';
import { BahiaService } from '../../core/services/bahia.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { EtiquetaPipe } from '../../shared/etiqueta.pipe';
import { BahiaDialogData, BahiaFormDialog } from './bahia-form.dialog';

/** Administracion de bahias de trabajo (solo ADMINISTRADOR). */
@Component({
  selector: 'app-bahias-admin-page',
  imports: [
    EtiquetaPipe,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatTooltipModule,
    MatProgressBarModule,
  ],
  template: `
    <section class="pagina">
      <header class="encabezado-pagina">
        <div>
          <h1>Bahías</h1>
          <p>Las bahías en mantenimiento no reciben reservas</p>
        </div>
        <button matButton="filled" (click)="abrirFormulario()">
          <mat-icon>add</mat-icon>
          Nueva bahía
        </button>
      </header>

      @if (cargando()) {
        <mat-progress-bar mode="indeterminate" />
      }

      <div class="tabla-contenedor">
        <table mat-table [dataSource]="bahias()">
          <ng-container matColumnDef="nombre">
            <th mat-header-cell *matHeaderCellDef>Bahía</th>
            <td mat-cell *matCellDef="let bahia">{{ bahia.nombreBahia }}</td>
          </ng-container>
          <ng-container matColumnDef="estado">
            <th mat-header-cell *matHeaderCellDef>Estado</th>
            <td mat-cell *matCellDef="let bahia">
              <span class="estado" [class]="bahia.estado">{{ bahia.estado | etiqueta }}</span>
            </td>
          </ng-container>
          <ng-container matColumnDef="acciones">
            <th mat-header-cell *matHeaderCellDef>Acciones</th>
            <td mat-cell *matCellDef="let bahia">
              <button matButton [matMenuTriggerFor]="menuEstado">
                <mat-icon>swap_horiz</mat-icon>
                Cambiar estado
              </button>
              <mat-menu #menuEstado="matMenu">
                @for (estado of estados; track estado) {
                  <button mat-menu-item [disabled]="estado === bahia.estado" (click)="cambiarEstado(bahia, estado)">
                    {{ estado | etiqueta }}
                  </button>
                }
              </mat-menu>
              <button matIconButton matTooltip="Editar" aria-label="Editar" (click)="abrirFormulario(bahia)">
                <mat-icon>edit</mat-icon>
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
export class BahiasAdminPage {
  private readonly bahiaService = inject(BahiaService);
  private readonly notificacion = inject(NotificacionService);
  private readonly dialog = inject(MatDialog);

  readonly columnas = ['nombre', 'estado', 'acciones'];
  readonly estados: EstadoBahia[] = ['DISPONIBLE', 'OCUPADA', 'MANTENIMIENTO'];
  readonly bahias = signal<Bahia[]>([]);
  readonly cargando = signal(true);

  constructor() {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.bahiaService.listar().subscribe({
      next: (bahias) => {
        this.bahias.set(bahias);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  cambiarEstado(bahia: Bahia, estado: EstadoBahia): void {
    this.bahiaService.cambiarEstado(bahia.idBahia, estado).subscribe({
      next: (actualizada) => {
        this.bahias.update((bahias) => bahias.map((b) => (b.idBahia === actualizada.idBahia ? actualizada : b)));
        this.notificacion.exito(`${actualizada.nombreBahia} ahora está en estado ${estado.toLowerCase()}`);
      },
      error: () => undefined,
    });
  }

  abrirFormulario(bahia?: Bahia): void {
    this.dialog
      .open<BahiaFormDialog, BahiaDialogData, Bahia>(BahiaFormDialog, { data: { bahia }, width: '480px' })
      .afterClosed()
      .pipe(filter(Boolean))
      .subscribe((guardada) => {
        this.notificacion.exito(`${guardada.nombreBahia} guardada`);
        this.cargar();
      });
  }
}