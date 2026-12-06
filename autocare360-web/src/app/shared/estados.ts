import { EstadoBahia, EstadoCita, Rol } from '../core/models/api.models';

export const ETIQUETA_ESTADO_CITA: Record<EstadoCita, string> = {
  PENDIENTE: 'Pendiente',
  CONFIRMADA: 'Confirmada',
  FINALIZADA: 'Finalizada',
  CANCELADA: 'Cancelada',
};

export const ETIQUETA_ESTADO_BAHIA: Record<EstadoBahia, string> = {
  DISPONIBLE: 'Disponible',
  OCUPADA: 'Ocupada',
  MANTENIMIENTO: 'Mantenimiento',
};

export const ETIQUETA_ROL: Record<Rol, string> = {
  CLIENTE: 'Cliente',
  RECEPCIONISTA: 'Recepcionista',
  ADMINISTRADOR: 'Administrador',
};

/** Mismas transiciones que EstadoCita.puedeCambiarA() en la API. */
export const TRANSICIONES_CITA: Record<EstadoCita, EstadoCita[]> = {
  PENDIENTE: ['CONFIRMADA', 'CANCELADA'],
  CONFIRMADA: ['FINALIZADA', 'CANCELADA'],
  FINALIZADA: [],
  CANCELADA: [],
};

export function esCitaActiva(estado: EstadoCita): boolean {
  return estado === 'PENDIENTE' || estado === 'CONFIRMADA';
}