package com.autocare360.api.logging;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.slf4j.MDC;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.UUID;
import java.util.regex.Pattern;

import static net.logstash.logback.argument.StructuredArguments.kv;

/**
 * Asigna un identificador a cada peticion (X-Request-Id), lo agrega a todos los logs (MDC)
 * y registra un log estructurado con el estado HTTP y la duracion de cada llamada a la API.
 */
@Slf4j
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class CorrelacionFilter extends OncePerRequestFilter {

    public static final String CABECERA = "X-Request-Id";
    private static final Pattern ID_VALIDO = Pattern.compile("^[A-Za-z0-9-]{1,36}$");

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {

        String requestId = request.getHeader(CABECERA);
        if (requestId == null || !ID_VALIDO.matcher(requestId).matches()) {
            requestId = UUID.randomUUID().toString().substring(0, 8);
        }
        String ruta = request.getRequestURI().substring(request.getContextPath().length());

        MDC.put("requestId", requestId);
        response.setHeader(CABECERA, requestId);
        long inicio = System.nanoTime();
        try {
            chain.doFilter(request, response);
        } finally {
            long duracionMs = (System.nanoTime() - inicio) / 1_000_000;
            if (ruta.startsWith("/api/")) {
                int estado = response.getStatus();
                if (estado >= 500) {
                    log.warn("HTTP {} {} -> {} ({})", request.getMethod(), ruta,
                            kv("estado", estado), kv("duracionMs", duracionMs));
                } else {
                    log.info("HTTP {} {} -> {} ({})", request.getMethod(), ruta,
                            kv("estado", estado), kv("duracionMs", duracionMs));
                }
            }
            MDC.clear();
        }
    }
}
