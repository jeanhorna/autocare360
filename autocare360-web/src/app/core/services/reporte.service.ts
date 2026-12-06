import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { FiltroPanel } from '../models/api.models';
import { paramsDeFiltro } from './cita.service';

export interface ArchivoDescargado {
  nombre: string;
  contenido: Blob;
}

/** Descarga de reportes Excel generados con Apache POI en la API. */
@Injectable({ providedIn: 'root' })
export class ReporteService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/reportes`;

  descargarCitasExcel(filtro: FiltroPanel): Observable<ArchivoDescargado> {
    return this.http
      .get(`${this.url}/citas/excel`, { params: paramsDeFiltro(filtro), observe: 'response', responseType: 'blob' })
      .pipe(map((respuesta) => aArchivo(respuesta, `citas_${filtro.fecha}.xlsx`)));
  }

  /** Dispara la descarga del archivo en el navegador. */
  guardar(archivo: ArchivoDescargado): void {
    const url = URL.createObjectURL(archivo.contenido);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = archivo.nombre;
    enlace.click();
    URL.revokeObjectURL(url);
  }
}

function aArchivo(respuesta: HttpResponse<Blob>, nombrePorDefecto: string): ArchivoDescargado {
  return {
    nombre: nombreDesdeContentDisposition(respuesta.headers.get('Content-Disposition')) ?? nombrePorDefecto,
    contenido: respuesta.body ?? new Blob(),
  };
}

/** 'attachment; filename="citas_2026-11-20.xlsx"' -> 'citas_2026-11-20.xlsx' */
export function nombreDesdeContentDisposition(cabecera: string | null): string | null {
  const coincidencia = cabecera?.match(/filename="?([^";]+)"?/i);
  return coincidencia ? coincidencia[1] : null;
}