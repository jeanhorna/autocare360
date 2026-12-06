import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Observable, filter, of, switchMap } from 'rxjs';
import { Bahia, Cita, EstadoCita, FiltroPanel } from '../../core/models/api.models';
import { BahiaService } from '../../core/services/bahia.service';
import { CitaService } from '../../core/services/cita.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { ReporteService } from '../../core/services/reporte.service';
import { aFechaIso, hoy } from '../../core/utils/fechas';
import { confirmar } from '../../shared/confirmar.dialog';
import { ETIQUETA_ESTADO_CITA, TRANSICIONES_CITA } from '../../shared/estados';
import { EtiquetaPipe } from '../../shared/etiqueta.pipe';

interface AccionEstado {
  estado: EstadoCita;
  texto: string;
  icono: string;
}

const ACCIONES: Record<EstadoCita, AccionEstado> = {
  PENDIENTE: { estado: 'PENDIENTE', texto: 'Pendiente', icono: 'schedule' },
  CONFIRMADA: { estado: 'CONFIRMADA', texto: 'Confirmar llegada', icono: 'check_circle' },
  FINALIZADA: { estado: 'FINALIZADA', texto: 'Finalizar servicio', icono: 'task_alt' },
  CANCELADA: { estado: 'CANCELADA', texto: 'Cancelar', icono: 'cancel' },
};

/** Panel de Control de Recepcion (RF-05): citas del dia, filtros, validacion de codigo y Excel. */
@Component({
  selector: 'app-panel-recepcion-page',
  imports: [
    ReactiveFormsModule,
    DatePipe,
    CurrencyPipe,
    EtiquetaPipe,
    MatCardModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatProgressBarModule,
  ],
  templateUrl: './panel-recepcion.page.html',
  styleUrl: './panel-recepcion.page.scss',
})
export class PanelRecepcionPage {
  private readonly citaService = inject(CitaService);
  private readonly bahiaService = inject(BahiaService);
  private readonly reporteService = inject(ReporteService);
  private readonly notificacion = inject(NotificacionService);
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly columnas = ['hora', 'codigo', 'cliente', 'vehiculo', 'servicio', 'bahia', 'estado', 'acciones'];
  readonly estados: EstadoCita[] = ['PENDIENTE', 'CONFIRMADA', 'FINALIZADA', 'CANCELADA'];

  readonly bahias = signal<Bahia[]>([]);
  readonly citas = signal<Cita[]>([]);
  readonly cargando = signal(false);
  readonly descargando = signal(false);
  readonly citaEncontrada = signal<Cita | null>(null);

  readonly filtros = this.fb.group({
    fecha: this.fb.control<Date>(hoy()),
    estado: this.fb.control<EstadoCita | null>(null),
    idBahia: this.fb.control<number | null>(null),
  });
  readonly busqueda = this.fb.group({ codigo: '' });

  /** Indicadores del dia. */
  readonly resumen = computed(() => {
    const citas = this.citas();
    const contar = (estado: EstadoCita) => citas.filter((c) => c.estadoCita === estado).length;
    return {
      total: citas.length,
      pendientes: contar('PENDIENTE'),
      confirmadas: contar('CONFIRMADA'),
      finalizadas: contar('FINALIZADA'),
      ingreso: citas.filter((c) => c.estadoCita !== 'CANCELADA').reduce((suma, c) => suma + c.costoEstimado, 0),
    };
  });

  constructor() {
    this.bahiaService.listar().subscribe({ next: (bahias) => this.bahias.set(bahias), error: () => undefined });
    this.filtros.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.buscar());
    this.buscar();
  }

  buscar(): void {
    this.cargando.set(true);
    this.citaService.panel(this.filtroActual()).subscribe({
      next: (citas) => {
        this.citas.set(citas);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  /** Paso 7 del BPMN: recepcion valida el codigo de la constancia. */
  validarCodigo(): void {
    const codigo = this.busqueda.controls.codigo.value.trim();
    if (!codigo) {
      return;
    }
    this.citaService.porCodigo(codigo).subscribe({
      next: (cita) => this.citaEncontrada.set(cita),
      error: () => this.citaEncontrada.set(null),
    });
  }

  limpiarBusqueda(): void {
    this.busqueda.reset();
    this.citaEncontrada.set(null);
  }

  acciones(cita: Cita): AccionEstado[] {
    return TRANSICIONES_CITA[cita.estadoCita].map((estado) => ACCIONES[estado]);
  }

  cambiarEstado(cita: Cita, estado: EstadoCita): void {
    const confirmacion$: Observable<boolean> =
      estado === 'CANCELADA'
        ? confirmar(this.dialog, {
            titulo: 'Cancelar cita',
            mensaje: `¿Cancelar la cita ${cita.codigoCita} de ${cita.cliente}?`,
            textoConfirmar: 'Cancelar cita',
          })
        : of(true);

    confirmacion$
      .pipe(
        filter(Boolean),
        switchMap(() => this.citaService.cambiarEstado(cita.idCita, estado)),
      )
      .subscribe({
        next: (actualizada) => {
          this.notificacion.exito(`Cita ${actualizada.codigoCita}: ${ETIQUETA_ESTADO_CITA[estado].toLowerCase()}`);
          this.citas.update((citas) => citas.map((c) => (c.idCita === actualizada.idCita ? actualizada : c)));
          if (this.citaEncontrada()?.idCita === actualizada.idCita) {
            this.citaEncontrada.set(actualizada);
          }
        },
        error: () => undefined,
      });
  }

  descargarExcel(): void {
    this.descargando.set(true);
    this.reporteService.descargarCitasExcel(this.filtroActual()).subscribe({
      next: (archivo) => {
        this.reporteService.guardar(archivo);
        this.descargando.set(false);
      },
      error: () => this.descargando.set(false),
    });
  }

  private filtroActual(): FiltroPanel {
    const { fecha, estado, idBahia } = this.filtros.getRawValue();
    return { fecha: aFechaIso(fecha ?? hoy()), estado, idBahia };
  }
}