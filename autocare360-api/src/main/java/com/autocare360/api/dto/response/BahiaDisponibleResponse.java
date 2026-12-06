package com.autocare360.api.dto.response;

import java.time.LocalTime;
import java.util.List;

public record BahiaDisponibleResponse(
        Integer idBahia,
        String nombreBahia,
        List<LocalTime> horariosLibres
) {
    /** Copia inmutable: la respuesta no puede modificarse despues de creada. */
    public BahiaDisponibleResponse {
        horariosLibres = List.copyOf(horariosLibres);
    }
}