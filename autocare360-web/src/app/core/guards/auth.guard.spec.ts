import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { AuthResponse, Rol } from '../models/api.models';
import { CLAVE_SESION } from '../services/auth.service';
import { authGuard, invitadoGuard, rolGuard } from './auth.guard';

function guardarSesion(rol: Rol): void {
  const sesion: AuthResponse = {
    token: 'jwt-de-prueba',
    tipo: 'Bearer',
    expiraEn: new Date(Date.now() + 3_600_000).toISOString(),
    usuario: { idUsuario: 1, nombre: 'Ana', apellido: 'Torres', correo: 'ana@test.com', telefono: null, rol },
  };
  localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
}

describe('Guards de rutas', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
  });

  function ejecutar(guard: CanActivateFn, url = '/mis-citas') {
    return TestBed.runInInjectionContext(() =>
      guard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot),
    );
  }

  function rutaDe(resultado: unknown): string {
    expect(resultado).toBeInstanceOf(UrlTree);
    return TestBed.inject(Router).serializeUrl(resultado as UrlTree);
  }

  it('authGuard envia al login recordando la URL solicitada', () => {
    expect(rutaDe(ejecutar(authGuard))).toBe('/login?returnUrl=%2Fmis-citas');
  });

  it('authGuard deja pasar a un usuario con sesion', () => {
    guardarSesion('CLIENTE');
    expect(ejecutar(authGuard)).toBe(true);
  });

  it('rolGuard bloquea a un cliente en el panel de recepcion', () => {
    guardarSesion('CLIENTE');
    expect(rutaDe(ejecutar(rolGuard('RECEPCIONISTA', 'ADMINISTRADOR'), '/recepcion'))).toBe('/');
  });

  it('rolGuard permite el acceso al recepcionista', () => {
    guardarSesion('RECEPCIONISTA');
    expect(ejecutar(rolGuard('RECEPCIONISTA', 'ADMINISTRADOR'), '/recepcion')).toBe(true);
  });

  it('invitadoGuard redirige al inicio si ya hay sesion', () => {
    guardarSesion('ADMINISTRADOR');
    expect(rutaDe(ejecutar(invitadoGuard, '/login'))).toBe('/recepcion');
  });
});