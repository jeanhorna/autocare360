package com.autocare360.api.monitoreo;

import com.autocare360.api.dao.CitaDao;
import com.autocare360.api.model.enums.EstadoCita;
import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.MeterRegistry;
import org.springframework.stereotype.Component;

/** Metricas de negocio publicadas en /actuator/metrics y /actuator/prometheus. */
@Component
public class MetricasNegocio {

    public MetricasNegocio(MeterRegistry registro, CitaDao citaDao) {
        for (EstadoCita estado : EstadoCita.values()) {
            Gauge.builder("autocare.citas", citaDao, dao -> dao.countByEstadoCita(estado))
                    .description("Cantidad de citas registradas por estado")
                    .tag("estado", estado.name())
                    .register(registro);
        }
    }
}