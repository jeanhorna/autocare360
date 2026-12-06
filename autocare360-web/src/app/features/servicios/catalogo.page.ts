import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { Servicio } from '../../core/models/api.models';
import { ServicioService } from '../../core/services/servicio.service';

/** Pantalla del Catalogo de Servicios (RF-03): publica. */
@Component({
  selector: 'app-catalogo-page',
  imports: [RouterLink, CurrencyPipe, MatCardModule, MatButtonModule, MatIconModule, MatProgressBarModule],
  templateUrl: './catalogo.page.html',
})
export class CatalogoPage {
  private readonly servicioService = inject(ServicioService);

  readonly servicios = signal<Servicio[]>([]);
  readonly cargando = signal(true);

  constructor() {
    this.servicioService.listar().subscribe({
      next: (servicios) => {
        this.servicios.set(servicios);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  /** Icono segun el tipo de servicio. */
  icono(servicio: Servicio): string {
    const nombre = servicio.nombreServicio.toLowerCase();
    if (nombre.includes('aceite')) return 'oil_barrel';
    if (nombre.includes('freno')) return 'tire_repair';
    if (nombre.includes('motor') || nombre.includes('diagn')) return 'engineering';
    if (nombre.includes('alinea') || nombre.includes('balanceo')) return 'tire_repair';
    if (nombre.includes('afina')) return 'tune';
    return 'build';
  }
}