/* Modelos TypeScript equivalentes a los DTOs de la API REST (autocare360-api). */

export type Rol = 'CLIENTE' | 'RECEPCIONISTA' | 'ADMINISTRADOR';
export type EstadoCita = 'PENDIENTE' | 'CONFIRMADA' | 'FINALIZADA' | 'CANCELADA';
export type EstadoBahia = 'DISPONIBLE' | 'OCUPADA' | 'MANTENIMIENTO';

// ===== Usuarios y autenticacion =====

export interface Usuario {
  idUsuario: number;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string | null;
  rol: Rol;
}

export interface AuthResponse {
  token: string;
  tipo: string;
  expiraEn: string;
  usuario: Usuario;
}

export interface LoginRequest {
  correo: string;
  contrasena: string;
}

export interface RegistroRequest {
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string | null;
  contrasena: string;
}

export interface UsuarioCrearRequest extends RegistroRequest {
  rol: Rol;
}

export interface PerfilRequest {
  nombre: string;
  apellido: string;
  telefono: string | null;
}

// ===== Catalogo =====

export interface Servicio {
  idServicio: number;
  nombreServicio: string;
  descripcion: string | null;
  costoEstimado: number;
  duracionEstimadaMin: number;
}

export interface ServicioRequest {
  nombreServicio: string;
  descripcion: string | null;
  costoEstimado: number;
  duracionEstimadaMin: number;
}

export interface Bahia {
  idBahia: number;
  nombreBahia: string;
  estado: EstadoBahia;
}

export interface BahiaRequest {
  nombreBahia: string;
  estado: EstadoBahia | null;
}

// ===== Vehiculos =====

export interface Vehiculo {
  placa: string;
  marca: string;
  modelo: string;
  anio: number;
  kilometraje: number;
  idUsuario: number;
  propietario: string;
}

export interface VehiculoRequest {
  placa: string;
  marca: string;
  modelo: string;
  anio: number;
  kilometraje: number;
}

export type VehiculoActualizarRequest = Omit<VehiculoRequest, 'placa'>;

// ===== Citas =====

export interface Cita {
  idCita: number;
  codigoCita: string;
  fechaHoraProgramada: string;
  fechaHoraFin: string;
  estadoCita: EstadoCita;
  idUsuario: number;
  cliente: string;
  placa: string;
  vehiculo: string;
  idServicio: number;
  nombreServicio: string;
  costoEstimado: number;
  duracionEstimadaMin: number;
  idBahia: number;
  nombreBahia: string;
}

export interface CitaRequest {
  placa: string;
  idServicio: number;
  /** null = el motor asigna automaticamente la primera bahia libre. */
  idBahia: number | null;
  /** Formato ISO local: 2026-11-20T09:00:00 */
  fechaHoraProgramada: string;
}

export interface BahiaDisponible {
  idBahia: number;
  nombreBahia: string;
  /** Horas libres en formato 'HH:mm' o 'HH:mm:ss'. */
  horariosLibres: string[];
}

export interface Disponibilidad {
  fecha: string;
  idServicio: number;
  nombreServicio: string;
  duracionEstimadaMin: number;
  bahias: BahiaDisponible[];
}

export interface FiltroPanel {
  /** Fecha en formato YYYY-MM-DD. */
  fecha: string;
  estado: EstadoCita | null;
  idBahia: number | null;
}

// ===== Errores =====

/** Formato unico de error devuelto por la API (GlobalExceptionHandler). */
export interface ApiError {
  timestamp: string;
  status: number;
  codigo: string;
  mensaje: string;
  ruta: string;
  errores?: Record<string, string>;
}