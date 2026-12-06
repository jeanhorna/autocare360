package com.autocare360.api.config;

import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** La aplicacion no debe arrancar sin un secreto JWT seguro (observacion O1). */
class JwtPropertiesTest {

    @Test
    void exigeQueSeConfigureElSecreto() {
        assertThatThrownBy(() -> new JwtProperties("", 120))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("app.jwt.secret");
    }

    @Test
    void rechazaUnSecretoDemasiadoCorto() {
        String corto = Base64.getEncoder().encodeToString("clave-corta".getBytes(StandardCharsets.UTF_8));
        assertThatThrownBy(() -> new JwtProperties(corto, 120))
                .isInstanceOf(IllegalArgumentException.class);
    }
}