package com.autocare360.api.util;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class EnmascaradorTest {

    @Test
    void ocultaElNombreDelCorreo() {
        assertThat(Enmascarador.correo("ana.torres@test.com")).isEqualTo("a***@test.com");
    }

    @Test
    void manejaValoresVaciosOInvalidos() {
        assertThat(Enmascarador.correo(null)).isEmpty();
        assertThat(Enmascarador.correo("sin-arroba")).isEqualTo("***");
    }
}