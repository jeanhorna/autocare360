import { paramsDeFiltro } from '../services/cita.service';
import { nombreDesdeContentDisposition } from '../services/reporte.service';
import { aFechaIso, combinarFechaHora, horaCorta } from './fechas';

describe('Utilidades de fechas y parametros', () => {
  it('formatea fechas como YYYY-MM-DD en hora local', () => {
    expect(aFechaIso(new Date(2026, 10, 5, 23, 30))).toBe('2026-11-05');
  });

  it('combina fecha y hora en el formato LocalDateTime de Java', () => {
    expect(horaCorta('09:00:00')).toBe('09:00');
    expect(combinarFechaHora('2026-11-20', '09:00:00')).toBe('2026-11-20T09:00:00');
  });

  it('arma los parametros del panel omitiendo filtros vacios', () => {
    expect(paramsDeFiltro({ fecha: '2026-11-20', estado: null, idBahia: null }).toString()).toBe('fecha=2026-11-20');
    expect(paramsDeFiltro({ fecha: '2026-11-20', estado: 'CONFIRMADA', idBahia: 2 }).toString()).toBe(
      'fecha=2026-11-20&estado=CONFIRMADA&idBahia=2',
    );
  });

  it('obtiene el nombre del Excel desde Content-Disposition', () => {
    expect(nombreDesdeContentDisposition('attachment; filename="citas_2026-11-20.xlsx"')).toBe('citas_2026-11-20.xlsx');
    expect(nombreDesdeContentDisposition(null)).toBeNull();
  });
});