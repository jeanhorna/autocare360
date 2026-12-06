import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PerfilRequest, Rol, Usuario, UsuarioCrearRequest } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/usuarios`;

  miPerfil(): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.url}/me`);
  }

  actualizarPerfil(datos: PerfilRequest): Observable<Usuario> {
    return this.http.put<Usuario>(`${this.url}/me`, datos);
  }

  listar(rol: Rol | null = null): Observable<Usuario[]> {
    const params = rol ? new HttpParams().set('rol', rol) : undefined;
    return this.http.get<Usuario[]>(this.url, { params });
  }

  crear(datos: UsuarioCrearRequest): Observable<Usuario> {
    return this.http.post<Usuario>(this.url, datos);
  }

  cambiarRol(idUsuario: number, rol: Rol): Observable<Usuario> {
    return this.http.patch<Usuario>(`${this.url}/${idUsuario}/rol`, { rol });
  }
}