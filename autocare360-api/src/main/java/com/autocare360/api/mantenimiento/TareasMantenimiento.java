package com.autocare360.api.mantenimiento;

import com.autocare360.api.dao.CitaDao;
import com.autocare360.api.model.Cita;
import com.autocare360.api.model.enums.EstadoCita;
import com.autocare360.api.report.ReporteArchivo;
import com.autocare360.api.service.ReporteService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import static net.logstash.logback.argument.StructuredArguments.kv;

/** Tareas de mantenimiento automatizadas (cron jobs de la aplicacion). */
@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.mantenimiento.habilitado", havingValue = "true", matchIfMissing = true)
public class TareasMantenimiento {

    /** Tolerancia antes de cancelar una cita pendiente que no se confirmo. */
    private static final long HORAS_TOLERANCIA = 1;

    private final CitaDao citaDao;
    private final ReporteService reporteService;
    private final Clock clock;

    @Value("${app.mantenimiento.carpeta-reportes:reportes}")
    private String carpetaReportes;

    /** Cada hora: cancela las citas PENDIENTES cuya hora paso hace mas de una hora sin confirmarse. */
    @Scheduled(cron = "${app.mantenimiento.cron.citas-vencidas:0 0 * * * *}", zone = "America/Lima")
    @Transactional
    public void cancelarCitasVencidas() {
        LocalDateTime limite = LocalDateTime.now(clock).minusHours(HORAS_TOLERANCIA);
        List<Cita> vencidas = citaDao.findByEstadoCitaAndFechaHoraProgramadaBefore(EstadoCita.PENDIENTE, limite);
        vencidas.forEach(cita -> cita.setEstadoCita(EstadoCita.CANCELADA));
        log.info("Tarea programada ejecutada {} {}", kv("tarea", "CANCELAR_CITAS_VENCIDAS"),
                kv("citasCanceladas", vencidas.size()));
    }

    /** Cada dia a las 06:00: guarda el reporte Excel con las citas del dia anterior. */
    @Scheduled(cron = "${app.mantenimiento.cron.reporte-diario:0 0 6 * * *}", zone = "America/Lima")
    public void generarReporteDiario() {
        LocalDate ayer = LocalDate.now(clock).minusDays(1);
        try {
            ReporteArchivo reporte = reporteService.generarReporteCitas(ayer, null, null);
            Path carpeta = Path.of(carpetaReportes);
            Files.createDirectories(carpeta);
            Path archivo = carpeta.resolve(reporte.nombreArchivo());
            Files.write(archivo, reporte.contenido());
            log.info("Tarea programada ejecutada {} {}", kv("tarea", "REPORTE_DIARIO"),
                    kv("archivo", archivo.toAbsolutePath().toString()));
        } catch (IOException | RuntimeException ex) {
            log.error("Fallo la tarea programada {}", kv("tarea", "REPORTE_DIARIO"), ex);
        }
    }
}