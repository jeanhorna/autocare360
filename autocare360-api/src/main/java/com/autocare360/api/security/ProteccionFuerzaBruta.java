package com.autocare360.api.security;

import com.google.common.base.Preconditions;
import com.google.common.cache.Cache;
import com.google.common.cache.CacheBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Duration;

/**
 * Proteccion contra fuerza bruta en el login (OWASP A07:2025).
 * Cuenta los intentos fallidos por correo con una cache de Google Guava; al llegar al maximo,
 * el correo queda bloqueado durante unos minutos.
 */
@Component
public final class ProteccionFuerzaBruta {

    private final int maxIntentos;
    private final Cache<String, Integer> intentosFallidos;

    public ProteccionFuerzaBruta(@Value("${app.seguridad.login.max-intentos:5}") int maxIntentos,
                                 @Value("${app.seguridad.login.minutos-bloqueo:15}") long minutosBloqueo) {
        Preconditions.checkArgument(maxIntentos > 0, "app.seguridad.login.max-intentos debe ser mayor a 0");
        Preconditions.checkArgument(minutosBloqueo > 0, "app.seguridad.login.minutos-bloqueo debe ser mayor a 0");
        this.maxIntentos = maxIntentos;
        this.intentosFallidos = CacheBuilder.newBuilder()
                .expireAfterWrite(Duration.ofMinutes(minutosBloqueo))
                .maximumSize(10_000)
                .build();
    }

    public boolean estaBloqueado(String correo) {
        Integer intentos = intentosFallidos.getIfPresent(correo);
        return intentos != null && intentos >= maxIntentos;
    }

    /** Registra un intento fallido y devuelve el total acumulado. */
    public int registrarFallo(String correo) {
        return intentosFallidos.asMap().merge(correo, 1, Integer::sum);
    }

    public void registrarExito(String correo) {
        intentosFallidos.invalidate(correo);
    }
}