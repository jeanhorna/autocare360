import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AuthResponse, Rol } from '../models/api.models';
import { AuthService, CLAVE_SESION } from './auth.service';

function respuestaLogin(rol: Rol, minutosDeVigencia = 120): AuthResponse {
  return {
    token: 'jwt-de-prueba',
    tipo: 'Bearer',
    expiraEn: new Date(Date.now() + minutosDeVigencia * 60_000).toISOString(),
    usuario: { idUsuario: 1, nombre: 'Ana', apellido: 'Torres', correo: 'ana@test.com', telefono: null, rol },
  };
}

describe('AuthService', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function iniciarSesion(auth: AuthService, rol: Rol): void {
    auth.login({ correo: 'ana@test.com', contrasena: 'Clave1234' }).subscribe();
    const peticion = http.expectOne(`${environment.apiUrl}/auth/login`);
    expect(peticion.request.method).toBe('POST');
    peticion.flush(respuestaLogin(rol));
  }

  it('inicia sesion y guarda el token', () => {
    const auth = TestBed.inject(AuthService);

    iniciarSesion(auth, 'CLIENTE');

    expect(auth.estaAutenticado()).toBe(true);
    expect(auth.token()).toBe('jwt-de-prueba');
    expect(auth.esPersonal()).toBe(false);
    expect(auth.rutaInicio()).toBe('/mis-citas');
    expect(localStorage.getItem(CLAVE_SESION)).toContain('jwt-de-prueba');
  });

  it('identifica al personal del taller', () => {
    const auth = TestBed.inject(AuthService);

    iniciarSesion(auth, 'RECEPCIONISTA');

    expect(auth.esPersonal()).toBe(true);
    expect(auth.esAdmin()).toBe(false);
    expect(auth.rutaInicio()).toBe('/recepcion');
  });

  it('cerrar sesion limpia el almacenamiento', () => {
    const auth = TestBed.inject(AuthService);
    iniciarSesion(auth, 'CLIENTE');

    auth.cerrarSesion(false);

    expect(auth.estaAutenticado()).toBe(false);
    expect(auth.usuario()).toBeNull();
    expect(localStorage.getItem(CLAVE_SESION)).toBeNull();
  });

  it('ignora una sesion guardada que ya expiro', () => {
    localStorage.setItem(CLAVE_SESION, JSON.stringify(respuestaLogin('CLIENTE', -5)));

    const auth = TestBed.inject(AuthService);

    expect(auth.estaAutenticado()).toBe(false);
    expect(auth.token()).toBeNull();
  });
});