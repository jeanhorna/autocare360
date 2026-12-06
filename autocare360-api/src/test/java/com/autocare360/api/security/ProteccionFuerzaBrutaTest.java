package com.autocare360.api.security;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class ProteccionFuerzaBrutaTest {

    private final ProteccionFuerzaBruta proteccion = new ProteccionFuerzaBruta(3, 15);

    @Test
    void bloqueaAlAlcanzarElMaximoDeIntentos() {
        proteccion.registrarFallo("ana@test.com");
        proteccion.registrarFallo("ana@test.com");
        assertThat(proteccion.estaBloqueado("ana@test.com")).isFalse();

        assertThat(proteccion.registrarFallo("ana@test.com")).isEqualTo(3);
        assertThat(proteccion.estaBloqueado("ana@test.com")).isTrue();
        assertThat(proteccion.estaBloqueado("otro@test.com")).isFalse();
    }

    @Test
    void inicioExitosoReiniciaElContador() {
        proteccion.registrarFallo("ana@test.com");
        proteccion.registrarFallo("ana@test.com");
        proteccion.registrarExito("ana@test.com");

        assertThat(proteccion.registrarFallo("ana@test.com")).isEqualTo(1);
        assertThat(proteccion.estaBloqueado("ana@test.com")).isFalse();
    }
}