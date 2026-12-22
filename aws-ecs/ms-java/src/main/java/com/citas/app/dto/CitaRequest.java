package com.citas.app.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * DTO de entrada para crear una cita. Incluye los datos del paciente
 * y los datos propios de la cita. Todos los campos son obligatorios.
 */
public class CitaRequest {

    @NotBlank(message = "El nombre del paciente es obligatorio")
    private String pacienteNombre;

    @NotBlank(message = "El documento del paciente es obligatorio")
    private String pacienteDocumento;

    @NotBlank(message = "El telefono del paciente es obligatorio")
    private String pacienteTelefono;

    @NotBlank(message = "La fecha de la cita es obligatoria")
    private String fecha;

    @NotBlank(message = "La hora de la cita es obligatoria")
    private String hora;

    @NotBlank(message = "El motivo de la cita es obligatorio")
    private String motivo;

    public String getPacienteNombre() {
        return pacienteNombre;
    }

    public void setPacienteNombre(String pacienteNombre) {
        this.pacienteNombre = pacienteNombre;
    }

    public String getPacienteDocumento() {
        return pacienteDocumento;
    }

    public void setPacienteDocumento(String pacienteDocumento) {
        this.pacienteDocumento = pacienteDocumento;
    }

    public String getPacienteTelefono() {
        return pacienteTelefono;
    }

    public void setPacienteTelefono(String pacienteTelefono) {
        this.pacienteTelefono = pacienteTelefono;
    }

    public String getFecha() {
        return fecha;
    }

    public void setFecha(String fecha) {
        this.fecha = fecha;
    }

    public String getHora() {
        return hora;
    }

    public void setHora(String hora) {
        this.hora = hora;
    }

    public String getMotivo() {
        return motivo;
    }

    public void setMotivo(String motivo) {
        this.motivo = motivo;
    }
}
