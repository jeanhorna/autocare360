import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AuthResponse } from '../models/api.models';
import { CLAVE_SESION } from '../services/auth.service';
import { authInterceptor } from './auth.interceptor';

const SESION: AuthResponse = {
  token: 'jwt-de-prueba',
  tipo: 'Bearer',
  expiraEn: new Date(Date.now() + 3_600_000).toISOString(),
  usuario: { idUsuario: 1, nombre: 'Ana', apellido: 'Torres', correo: 'ana@test.com', telefono: null, rol: 'CLIENTE' },
};

describe('authInterceptor', () => {
  let http: HttpTestingController;
  let cliente: HttpClient;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    cliente = TestBed.inject(HttpClient);
  });

  afterEach(() => http.verify());

  it('agrega el token JWT a las peticiones de la API', () => {
    localStorage.setItem(CLAVE_SESION, JSON.stringify(SESION));

    cliente.get(`${environment.apiUrl}/vehiculos/mis-vehiculos`).subscribe();

    const peticion = http.expectOne(`${environment.apiUrl}/vehiculos/mis-vehiculos`);
    expect(peticion.request.headers.get('Authorization')).toBe('Bearer jwt-de-prueba');
    peticion.flush([]);
  });

  it('no envia el token a otros dominios', () => {
    localStorage.setItem(CLAVE_SESION, JSON.stringify(SESION));

    cliente.get('https://otro-sitio.com/datos').subscribe();

    const peticion = http.expectOne('https://otro-sitio.com/datos');
    expect(peticion.request.headers.has('Authorization')).toBe(false);
    peticion.flush({});
  });

  it('no agrega cabecera si no hay sesion', () => {
    cliente.get(`${environment.apiUrl}/servicios`).subscribe();

    const peticion = http.expectOne(`${environment.apiUrl}/servicios`);
    expect(peticion.request.headers.has('Authorization')).toBe(false);
    peticion.flush([]);
  });
});