/** Convierte un Date a 'YYYY-MM-DD' usando la hora local (sin desfase UTC de toISOString). */
export function aFechaIso(fecha: Date): string {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

/** '09:00:00' o '09:00' -> '09:00' */
export function horaCorta(hora: string): string {
  return hora.substring(0, 5);
}

/** ('2026-11-20', '09:00') -> '2026-11-20T09:00:00' (formato LocalDateTime de Java). */
export function combinarFechaHora(fechaIso: string, hora: string): string {
  return `${fechaIso}T${horaCorta(hora)}:00`;
}

/** Fecha de hoy a las 00:00 (hora local). */
export function hoy(): Date {
  const fecha = new Date();
  fecha.setHours(0, 0, 0, 0);
  return fecha;
}

/** Fecha de manana a las 00:00 (hora local). */
export function manana(): Date {
  const fecha = hoy();
  fecha.setDate(fecha.getDate() + 1);
  return fecha;
}