import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { Cita } from '../../core/models/api.models';
import { CitaService } from '../../core/services/cita.service';
import { EtiquetaPipe } from '../../shared/etiqueta.pipe';

/** Constancia Digital de la cita con su codigo unico. */
@Component({
  selector: 'app-constancia-page',
  imports: [RouterLink, DatePipe, CurrencyPipe, EtiquetaPipe, MatCardModule, MatButtonModule, MatIconModule, MatProgressBarModule],
  templateUrl: './constancia.page.html',
})
export class ConstanciaPage implements OnInit {
  private readonly citaService = inject(CitaService);

  /** Parametro de ruta /citas/:codigo */
  readonly codigo = input.required<string>();

  readonly cita = signal<Cita | null>(null);
  readonly cargando = signal(true);

  ngOnInit(): void {
    this.citaService.porCodigo(this.codigo()).subscribe({
      next: (cita) => {
        this.cita.set(cita);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  imprimir(): void {
    window.print();
  }
}