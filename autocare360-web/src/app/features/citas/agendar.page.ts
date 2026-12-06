import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterLink } from '@angular/router';
import { forkJoin, merge } from 'rxjs';
import { BahiaDisponible, Disponibilidad, Servicio, Vehiculo } from '../../core/models/api.models';
import { CitaService } from '../../core/services/cita.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { ServicioService } from '../../core/services/servicio.service';
import { VehiculoService } from '../../core/services/vehiculo.service';
import { aFechaIso, combinarFechaHora, horaCorta, hoy, manana } from '../../core/utils/fechas';

export interface HorarioSeleccionado {
  idBahia: number;
  nombreBahia: string;
  hora: string;
}

/** Calendario Interactivo de Bahias (RF-04): disponibilidad en tiempo real y reserva sin colisiones. */
@Component({
  selector: 'app-agendar-page',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    DatePipe,
    CurrencyPipe,
    MatCardModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatDatepickerModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
  ],
  templateUrl: './agendar.page.html',
  styleUrl: './agendar.page.scss',
})
export class AgendarPage implements OnInit {
  private readonly vehiculoService = inject(VehiculoService);
  private readonly servicioService = inject(ServicioService);
  private readonly citaService = inject(CitaService);
  private readonly notificacion = inject(NotificacionService);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  /** Query param ?servicio=ID (viene desde el catalogo). */
  readonly servicio = input<string>();

  readonly fechaMinima = hoy();
  readonly horaCorta = horaCorta;

  readonly vehiculos = signal<Vehiculo[]>([]);
  readonly servicios = signal<Servicio[]>([]);
  readonly cargandoDatos = signal(true);
  readonly disponibilidad = signal<Disponibilidad | null>(null);
  readonly cargandoDisponibilidad = signal(false);
  readonly seleccion = signal<HorarioSeleccionado | null>(null);
  readonly reservando = signal(false);

  readonly form = this.fb.group({
    placa: this.fb.control('', Validators.required),
    idServicio: this.fb.control<number | null>(null, Validators.required),
    fecha: this.fb.control<Date | null>(manana(), Validators.required),
  });

  private readonly valores = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });

  readonly servicioElegido = computed(() => this.servicios().find((s) => s.idServicio === this.valores().idServicio));
  readonly vehiculoElegido = computed(() => this.vehiculos().find((v) => v.placa === this.valores().placa));
  readonly totalHorarios = computed(
    () => this.disponibilidad()?.bahias.reduce((total, bahia) => total + bahia.horariosLibres.length, 0) ?? 0,
  );

  constructor() {
    forkJoin({ vehiculos: this.vehiculoService.misVehiculos(), servicios: this.servicioService.listar() }).subscribe({
      next: ({ vehiculos, servicios }) => {
        this.vehiculos.set(vehiculos);
        this.servicios.set(servicios);
        this.cargandoDatos.set(false);
        if (vehiculos.length === 1) {
          this.form.controls.placa.setValue(vehiculos[0].placa);
        }
      },
      error: () => this.cargandoDatos.set(false),
    });

    // Cada vez que cambia el servicio o la fecha se consulta la disponibilidad
    merge(this.form.controls.idServicio.valueChanges, this.form.controls.fecha.valueChanges)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.cargarDisponibilidad());
  }

  ngOnInit(): void {
    const idServicio = Number(this.servicio());
    if (idServicio) {
      this.form.controls.idServicio.setValue(idServicio);
    }
  }

  cargarDisponibilidad(): void {
    const { idServicio, fecha } = this.form.getRawValue();
    this.seleccion.set(null);
    if (!idServicio || !fecha) {
      this.disponibilidad.set(null);
      return;
    }
    this.cargandoDisponibilidad.set(true);
    this.citaService.disponibilidad(aFechaIso(fecha), idServicio).subscribe({
      next: (disponibilidad) => {
        this.disponibilidad.set(disponibilidad);
        this.cargandoDisponibilidad.set(false);
      },
      error: () => {
        this.disponibilidad.set(null);
        this.cargandoDisponibilidad.set(false);
      },
    });
  }

  seleccionar(bahia: BahiaDisponible, hora: string): void {
    this.seleccion.set({ idBahia: bahia.idBahia, nombreBahia: bahia.nombreBahia, hora: horaCorta(hora) });
  }

  estaSeleccionado(bahia: BahiaDisponible, hora: string): boolean {
    const seleccion = this.seleccion();
    return seleccion !== null && seleccion.idBahia === bahia.idBahia && seleccion.hora === horaCorta(hora);
  }

  confirmarReserva(): void {
    const seleccion = this.seleccion();
    const { placa, idServicio, fecha } = this.form.getRawValue();
    if (!seleccion || !placa || !idServicio || !fecha) {
      this.form.markAllAsTouched();
      return;
    }

    this.reservando.set(true);
    this.citaService
      .reservar({
        placa,
        idServicio,
        idBahia: seleccion.idBahia,
        fechaHoraProgramada: combinarFechaHora(aFechaIso(fecha), seleccion.hora),
      })
      .subscribe({
        next: (cita) => {
          this.reservando.set(false);
          this.notificacion.exito(`Cita ${cita.codigoCita} reservada`);
          void this.router.navigate(['/citas', cita.codigoCita]);
        },
        error: () => {
          // Otro cliente pudo tomar el horario: se refresca el calendario
          this.reservando.set(false);
          this.cargarDisponibilidad();
        },
      });
  }
}