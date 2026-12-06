package com.autocare360.api.util;

import org.apache.commons.lang3.StringUtils;

/** Oculta datos personales antes de escribirlos en los logs. */
public final class Enmascarador {

    private Enmascarador() {
    }

    /** "ana.torres@test.com" -> "a***@test.com" */
    public static String correo(String correo) {
        if (StringUtils.isBlank(correo)) {
            return "";
        }
        int arroba = correo.indexOf('@');
        if (arroba <= 0) {
            return "***";
        }
        return correo.charAt(0) + "***" + correo.substring(arroba);
    }
}