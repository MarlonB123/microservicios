package com.citas.app.service;

import com.citas.app.dto.CitaRequest;
import com.citas.app.exception.CitaNotFoundException;
import com.citas.app.model.Cita;
import com.citas.app.repository.CitaRepository;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Logica de negocio para crear, listar y eliminar citas.
 */
@Service
public class CitaService {

    private final CitaRepository citaRepository;

    public CitaService(CitaRepository citaRepository) {
        this.citaRepository = citaRepository;
    }

    public Cita crearCita(CitaRequest request) {
        Long pacienteId = citaRepository.crearPaciente(
                request.getPacienteNombre(),
                request.getPacienteDocumento(),
                request.getPacienteTelefono()
        );

        return citaRepository.crearCita(
                pacienteId,
                request.getPacienteNombre(),
                request.getPacienteDocumento(),
                request.getPacienteTelefono(),
                request.getFecha(),
                request.getHora(),
                request.getMotivo()
        );
    }

    public List<Cita> listarCitas() {
        return citaRepository.listarCitas();
    }

    public void eliminarCita(Long id) {
        if (!citaRepository.existeCita(id)) {
            throw new CitaNotFoundException(id);
        }
        citaRepository.eliminarCita(id);
    }
}
