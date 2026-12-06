import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Servicio, ServicioRequest } from '../models/api.models';

/** RF-03: Catalogo de servicios. */
@Injectable({ providedIn: 'root' })
export class ServicioService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/servicios`;

  listar(): Observable<Servicio[]> {
    return this.http.get<Servicio[]>(this.url);
  }

  obtener(idServicio: number): Observable<Servicio> {
    return this.http.get<Servicio>(`${this.url}/${idServicio}`);
  }

  crear(datos: ServicioRequest): Observable<Servicio> {
    return this.http.post<Servicio>(this.url, datos);
  }

  actualizar(idServicio: number, datos: ServicioRequest): Observable<Servicio> {
    return this.http.put<Servicio>(`${this.url}/${idServicio}`, datos);
  }

  eliminar(idServicio: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${idServicio}`);
  }
}