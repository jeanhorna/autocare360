import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Cita, CitaRequest, Disponibilidad, EstadoCita, FiltroPanel } from '../models/api.models';

/** RF-04 (motor de reservas) y RF-05 (panel de recepcion). */
@Injectable({ providedIn: 'root' })
export class CitaService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/citas`;

  /** Horarios libres por bahia para un servicio en una fecha (YYYY-MM-DD). */
  disponibilidad(fecha: string, idServicio: number): Observable<Disponibilidad> {
    const params = new HttpParams().set('fecha', fecha).set('idServicio', idServicio);
    return this.http.get<Disponibilidad>(`${this.url}/disponibilidad`, { params });
  }

  reservar(datos: CitaRequest): Observable<Cita> {
    return this.http.post<Cita>(this.url, datos);
  }

  misCitas(): Observable<Cita[]> {
    return this.http.get<Cita[]>(`${this.url}/mis-citas`);
  }

  porCodigo(codigoCita: string): Observable<Cita> {
    return this.http.get<Cita>(`${this.url}/codigo/${encodeURIComponent(codigoCita.trim())}`);
  }

  panel(filtro: FiltroPanel): Observable<Cita[]> {
    return this.http.get<Cita[]>(`${this.url}/panel`, { params: paramsDeFiltro(filtro) });
  }

  cambiarEstado(idCita: number, estado: EstadoCita): Observable<Cita> {
    return this.http.patch<Cita>(`${this.url}/${idCita}/estado`, { estado });
  }

  cancelar(idCita: number): Observable<Cita> {
    return this.http.patch<Cita>(`${this.url}/${idCita}/cancelar`, {});
  }
}

/** Convierte el filtro del panel en query params, omitiendo los valores vacios. */
export function paramsDeFiltro(filtro: FiltroPanel): HttpParams {
  let params = new HttpParams().set('fecha', filtro.fecha);
  if (filtro.estado) {
    params = params.set('estado', filtro.estado);
  }
  if (filtro.idBahia !== null && filtro.idBahia !== undefined) {
    params = params.set('idBahia', filtro.idBahia);
  }
  return params;
}