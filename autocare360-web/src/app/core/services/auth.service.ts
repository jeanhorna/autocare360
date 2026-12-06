import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, LoginRequest, RegistroRequest, Rol, Usuario } from '../models/api.models';

export const CLAVE_SESION = 'autocare360.sesion';

/** Maneja la sesion del usuario (token JWT + datos) usando signals y localStorage. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly url = `${environment.apiUrl}/auth`;

  private readonly sesion = signal<AuthResponse | null>(leerSesionGuardada());

  readonly usuario = computed<Usuario | null>(() => this.sesion()?.usuario ?? null);
  readonly rol = computed<Rol | null>(() => this.usuario()?.rol ?? null);
  readonly esPersonal = computed(() => this.rol() === 'RECEPCIONISTA' || this.rol() === 'ADMINISTRADOR');
  readonly esAdmin = computed(() => this.rol() === 'ADMINISTRADOR');

  login(datos: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.url}/login`, datos).pipe(tap((r) => this.guardarSesion(r)));
  }

  registrar(datos: RegistroRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.url}/registro`, datos).pipe(tap((r) => this.guardarSesion(r)));
  }

  cerrarSesion(redirigir = true): void {
    this.sesion.set(null);
    try {
      localStorage.removeItem(CLAVE_SESION);
    } catch {
      /* almacenamiento no disponible */
    }
    if (redirigir) {
      void this.router.navigate(['/login']);
    }
  }

  /** true si hay sesion y el token no ha expirado. */
  estaAutenticado(): boolean {
    const sesion = this.sesion();
    return sesion !== null && new Date(sesion.expiraEn).getTime() > Date.now();
  }

  /** Token vigente o null. */
  token(): string | null {
    return this.estaAutenticado() ? this.sesion()!.token : null;
  }

  tieneRol(...roles: Rol[]): boolean {
    const rol = this.rol();
    return rol !== null && roles.includes(rol);
  }

  /** Pantalla de inicio segun el rol. */
  rutaInicio(): string {
    return this.esPersonal() ? '/recepcion' : '/mis-citas';
  }

  private guardarSesion(sesion: AuthResponse): void {
    this.sesion.set(sesion);
    try {
      localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
    } catch {
      /* almacenamiento no disponible */
    }
  }
}

function leerSesionGuardada(): AuthResponse | null {
  try {
    const texto = localStorage.getItem(CLAVE_SESION);
    if (!texto) {
      return null;
    }
    const sesion = JSON.parse(texto) as AuthResponse;
    return new Date(sesion.expiraEn).getTime() > Date.now() ? sesion : null;
  } catch {
    return null;
  }
}