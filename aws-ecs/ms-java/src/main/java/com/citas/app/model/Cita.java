package com.citas.app.model;

/**
 * Modelo de Cita medica. Incluye los datos del paciente embebidos
 * (nombre, documento, telefono) junto con los datos propios de la cita.
 */
public class Cita {

    private Long id;
    private Long pacienteId;

    // Datos del paciente (embebidos para facilitar la respuesta)
    private String pacienteNombre;
    private String pacienteDocumento;
    private String pacienteTelefono;

    // Datos de la cita
    private String fecha;
    private String hora;
    private String motivo;

    public Cita() {
    }

    public Cita(Long id, Long pacienteId, String pacienteNombre, String pacienteDocumento, String pacienteTelefono,
                String fecha, String hora, String motivo) {
        this.id = id;
        this.pacienteId = pacienteId;
        this.pacienteNombre = pacienteNombre;
        this.pacienteDocumento = pacienteDocumento;
        this.pacienteTelefono = pacienteTelefono;
        this.fecha = fecha;
        this.hora = hora;
        this.motivo = motivo;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getPacienteId() {
        return pacienteId;
    }

    public void setPacienteId(Long pacienteId) {
        this.pacienteId = pacienteId;
    }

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
