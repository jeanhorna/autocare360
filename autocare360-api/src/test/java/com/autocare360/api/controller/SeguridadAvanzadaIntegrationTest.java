package com.autocare360.api.controller;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Pruebas del Taller de Pruebas de Seguridad (OWASP Top 10:2025). */
class SeguridadAvanzadaIntegrationTest extends ApiIntegrationTestBase {

    /** A05 Inyeccion: la consulta es parametrizada; la cadena maliciosa solo es una placa inexistente. */
    @Test
    void inyeccionSqlEnPlacaNoExponeDatos() throws Exception {
        String token = registrarCliente("inyeccion@test.com");

        mockMvc.perform(get("/api/vehiculos/{placa}", "ABC' OR '1'='1")
                        .header(HttpHeaders.AUTHORIZATION, bearer(token)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.codigo").value("GEN-404"));
    }

    /** A05 Inyeccion: la validacion de entrada rechaza la cadena antes de llegar a la base de datos. */
    @Test
    void inyeccionSqlEnLoginEsRechazadaPorValidacion() throws Exception {
        mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(credenciales("' OR '1'='1", "' OR '1'='1")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.codigo").value("VAL-001"));
    }

    /** A05 Inyeccion: verifica el hallazgo de ZAP (falso positivo). idCita es numerico;
     *  la entrada maliciosa responde 400 y nunca llega a la base de datos. */
    @Test
    void inyeccionSqlEnIdCitaEsRechazada() throws Exception {
        String token = crearRecepcionista("recepcion.zap@test.com");

        for (String ataque : new String[]{"10 AND 1=1 --", "10 AND 1=2 --"}) {
            mockMvc.perform(patch("/api/citas/{idCita}/estado", ataque)
                            .header(HttpHeaders.AUTHORIZATION, bearer(token))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"estado\":\"CONFIRMADA\"}"))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.codigo").value("GEN-400"));
        }
    }

    /** A02 Configuracion: cabeceras de seguridad en todas las respuestas (observacion O4). */
    @Test
    void respuestasIncluyenCabecerasDeSeguridad() throws Exception {
        mockMvc.perform(get("/api/servicios"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Security-Policy", containsString("default-src 'self'")))
                .andExpect(header().string("Referrer-Policy", "no-referrer"))
                .andExpect(header().exists("Permissions-Policy"))
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(header().exists("X-Request-Id"));
    }

    /** A07 Autenticacion: bloqueo temporal tras cinco intentos fallidos (observacion O2). */
    @Test
    void bloqueaElLoginTrasCincoIntentosFallidos() throws Exception {
        String correo = "fuerza.bruta@test.com";
        registrarCliente(correo);

        for (int intento = 1; intento <= 5; intento++) {
            mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                            .content(credenciales(correo, "Incorrecta1")))
                    .andExpect(status().isUnauthorized());
        }

        mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(credenciales(correo, CLAVE)))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.codigo").value("SEG-001"));
    }

    private static String credenciales(String correo, String contrasena) {
        return "{\"correo\":\"%s\",\"contrasena\":\"%s\"}".formatted(correo, contrasena);
    }
}