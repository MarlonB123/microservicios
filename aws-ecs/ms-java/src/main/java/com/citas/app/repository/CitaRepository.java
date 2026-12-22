package com.citas.app.repository;

import com.citas.app.model.Cita;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.List;

/**
 * Repositorio basado en JdbcTemplate plano para persistir pacientes y citas
 * en SQLite. Se evita JPA/Hibernate para mayor robustez con este motor.
 */
@Repository
public class CitaRepository {

    private final JdbcTemplate jdbcTemplate;

    public CitaRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    /**
     * Inserta el paciente y devuelve el id generado.
     */
    public Long crearPaciente(String nombre, String documento, String telefono) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO pacientes (nombre, documento, telefono) VALUES (?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, nombre);
            ps.setString(2, documento);
            ps.setString(3, telefono);
            return ps;
        }, keyHolder);

        return keyHolder.getKey().longValue();
    }

    /**
     * Inserta la cita asociada a un paciente y devuelve la cita persistida.
     */
    public Cita crearCita(Long pacienteId, String pacienteNombre, String pacienteDocumento,
                           String pacienteTelefono, String fecha, String hora, String motivo) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO citas (paciente_id, paciente_nombre, paciente_documento, paciente_telefono, fecha, hora, motivo) " +
                            "VALUES (?, ?, ?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setLong(1, pacienteId);
            ps.setString(2, pacienteNombre);
            ps.setString(3, pacienteDocumento);
            ps.setString(4, pacienteTelefono);
            ps.setString(5, fecha);
            ps.setString(6, hora);
            ps.setString(7, motivo);
            return ps;
        }, keyHolder);

        Long id = keyHolder.getKey().longValue();
        return new Cita(id, pacienteId, pacienteNombre, pacienteDocumento, pacienteTelefono, fecha, hora, motivo);
    }

    public List<Cita> listarCitas() {
        String sql = "SELECT id, paciente_id, paciente_nombre, paciente_documento, paciente_telefono, fecha, hora, motivo " +
                "FROM citas ORDER BY id";
        return jdbcTemplate.query(sql, (rs, rowNum) -> new Cita(
                rs.getLong("id"),
                rs.getLong("paciente_id"),
                rs.getString("paciente_nombre"),
                rs.getString("paciente_documento"),
                rs.getString("paciente_telefono"),
                rs.getString("fecha"),
                rs.getString("hora"),
                rs.getString("motivo")
        ));
    }

    public boolean existeCita(Long id) {
        String sql = "SELECT COUNT(*) FROM citas WHERE id = ?";
        Integer count = jdbcTemplate.queryForObject(sql, Integer.class, id);
        return count != null && count > 0;
    }

    public void eliminarCita(Long id) {
        jdbcTemplate.update("DELETE FROM citas WHERE id = ?", id);
    }
}
