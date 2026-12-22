package com.citas.app.exception;

/**
 * Excepcion lanzada cuando se intenta eliminar o consultar una cita
 * que no existe en la base de datos.
 */
public class CitaNotFoundException extends RuntimeException {

    public CitaNotFoundException(Long id) {
        super("No existe una cita con id " + id);
    }
}
