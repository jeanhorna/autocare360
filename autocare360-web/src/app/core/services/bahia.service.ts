import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Bahia, BahiaRequest, EstadoBahia } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class BahiaService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/bahias`;

  listar(): Observable<Bahia[]> {
    return this.http.get<Bahia[]>(this.url);
  }

  listarOperativas(): Observable<Bahia[]> {
    return this.http.get<Bahia[]>(`${this.url}/operativas`);
  }

  crear(datos: BahiaRequest): Observable<Bahia> {
    return this.http.post<Bahia>(this.url, datos);
  }

  actualizar(idBahia: number, datos: BahiaRequest): Observable<Bahia> {
    return this.http.put<Bahia>(`${this.url}/${idBahia}`, datos);
  }

  cambiarEstado(idBahia: number, estado: EstadoBahia): Observable<Bahia> {
    return this.http.patch<Bahia>(`${this.url}/${idBahia}/estado`, { estado });
  }
}