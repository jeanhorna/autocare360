package com.autocare360.api.report;

/** Archivo generado listo para descargar. */
public record ReporteArchivo(String nombreArchivo, String contentType, byte[] contenido) {

    /** Copia defensiva: nadie puede alterar el Excel generado desde fuera. */
    public ReporteArchivo {
        contenido = contenido.clone();
    }

    @Override
    public byte[] contenido() {
        return contenido.clone();
    }
}