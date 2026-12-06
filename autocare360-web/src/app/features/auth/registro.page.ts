import { Component, inject, signal, viewChild } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatStepper, MatStepperModule } from '@angular/material/stepper';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { VehiculoService } from '../../core/services/vehiculo.service';
import { aplicarErroresServidor } from '../../core/utils/errores';
import {
  PATRON_TELEFONO,
  coincidenValidator,
  contrasenaSeguraValidator,
  placaValidator,
} from '../../shared/validadores';

/** Pantalla de Registro de Usuario y Vehiculo (RF-01 y RF-02). */
@Component({
  selector: 'app-registro-page',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatStepperModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule,
    MatProgressBarModule,
  ],
  templateUrl: './registro.page.html',
})
export class RegistroPage {
  private readonly auth = inject(AuthService);
  private readonly vehiculoService = inject(VehiculoService);
  private readonly notificacion = inject(NotificacionService);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly stepper = viewChild(MatStepper);

  readonly anioMaximo = new Date().getFullYear() + 1;
  readonly cargando = signal(false);
  readonly incluirVehiculo = signal(true);

  readonly datos = this.fb.group(
    {
      nombre: ['', [Validators.required, Validators.maxLength(50)]],
      apellido: ['', [Validators.required, Validators.maxLength(50)]],
      correo: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
      telefono: ['', [Validators.maxLength(20), Validators.pattern(PATRON_TELEFONO)]],
      contrasena: ['', [Validators.required, contrasenaSeguraValidator()]],
      confirmarContrasena: ['', Validators.required],
    },
    { validators: coincidenValidator('contrasena', 'confirmarContrasena') },
  );

  readonly vehiculo = this.fb.group({
    placa: ['', [Validators.required, placaValidator()]],
    marca: ['', [Validators.required, Validators.maxLength(50)]],
    modelo: ['', [Validators.required, Validators.maxLength(50)]],
    anio: [new Date().getFullYear(), [Validators.required, Validators.min(1950), Validators.max(this.anioMaximo)]],
    kilometraje: [0, [Validators.required, Validators.min(0)]],
  });

  registrar(): void {
    if (this.datos.invalid) {
      this.datos.markAllAsTouched();
      this.irAlPaso(0);
      return;
    }
    if (this.incluirVehiculo() && this.vehiculo.invalid) {
      this.vehiculo.markAllAsTouched();
      return;
    }

    this.cargando.set(true);
    const { confirmarContrasena: _confirmacion, telefono, ...resto } = this.datos.getRawValue();

    this.auth.registrar({ ...resto, telefono: telefono || null }).subscribe({
      next: () => (this.incluirVehiculo() ? this.registrarVehiculo() : this.finalizar()),
      error: (error: unknown) => {
        this.cargando.set(false);
        aplicarErroresServidor(this.datos, error);
        this.irAlPaso(0);
      },
    });
  }

  private registrarVehiculo(): void {
    this.vehiculoService.registrar(this.vehiculo.getRawValue()).subscribe({
      next: () => this.finalizar(),
      error: () => {
        // La cuenta ya fue creada: el vehiculo se puede registrar luego en "Mis vehiculos"
        this.cargando.set(false);
        void this.router.navigate(['/mis-vehiculos']);
      },
    });
  }

  private finalizar(): void {
    this.cargando.set(false);
    this.notificacion.exito('¡Bienvenido a Auto Care 360! Tu cuenta fue creada.');
    void this.router.navigate(['/agendar']);
  }

  private irAlPaso(indice: number): void {
    const stepper = this.stepper();
    if (stepper) {
      stepper.selectedIndex = indice;
    }
  }
}