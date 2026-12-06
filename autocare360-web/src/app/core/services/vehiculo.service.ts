import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Vehiculo, VehiculoActualizarRequest, VehiculoRequest } from '../models/api.models';

/** RF-02: Gestion de vehiculos por placa. */
@Injectable({ providedIn: 'root' })
export class VehiculoService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/vehiculos`;

  misVehiculos(): Observable<Vehiculo[]> {
    return this.http.get<Vehiculo[]>(`${this.url}/mis-vehiculos`);
  }

  listarTodos(): Observable<Vehiculo[]> {
    return this.http.get<Vehiculo[]>(this.url);
  }

  obtener(placa: string): Observable<Vehiculo> {
    return this.http.get<Vehiculo>(`${this.url}/${encodeURIComponent(placa)}`);
  }

  registrar(datos: VehiculoRequest): Observable<Vehiculo> {
    return this.http.post<Vehiculo>(this.url, datos);
  }

  actualizar(placa: string, datos: VehiculoActualizarRequest): Observable<Vehiculo> {
    return this.http.put<Vehiculo>(`${this.url}/${encodeURIComponent(placa)}`, datos);
  }

  darDeBaja(placa: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${encodeURIComponent(placa)}`);
  }
}