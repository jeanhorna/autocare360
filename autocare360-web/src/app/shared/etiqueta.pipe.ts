import { Pipe, PipeTransform } from '@angular/core';
import { ETIQUETA_ESTADO_BAHIA, ETIQUETA_ESTADO_CITA, ETIQUETA_ROL } from './estados';

const ETIQUETAS: Record<string, string> = { ...ETIQUETA_ESTADO_CITA, ...ETIQUETA_ESTADO_BAHIA, ...ETIQUETA_ROL };

/** Convierte un codigo de enum de la API en texto legible: 'PENDIENTE' -> 'Pendiente'. */
@Pipe({ name: 'etiqueta' })
export class EtiquetaPipe implements PipeTransform {
  transform(valor: string | null | undefined): string {
    return valor ? (ETIQUETAS[valor] ?? valor) : '';
  }
}