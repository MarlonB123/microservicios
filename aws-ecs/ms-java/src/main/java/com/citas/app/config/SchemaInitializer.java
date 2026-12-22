package com.citas.app.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * Crea el esquema de la base de datos SQLite al iniciar la aplicacion,
 * si las tablas aun no existen.
 */
@Component
public class SchemaInitializer implements CommandLineRunner {

    private final JdbcTemplate jdbcTemplate;

    public SchemaInitializer(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) {
        jdbcTemplate.execute(
                "CREATE TABLE IF NOT EXISTS pacientes (" +
                        "id INTEGER PRIMARY KEY AUTOINCREMENT, " +
                        "nombre TEXT NOT NULL, " +
                        "documento TEXT NOT NULL, " +
                        "telefono TEXT NOT NULL" +
                        ")"
        );

        jdbcTemplate.execute(
                "CREATE TABLE IF NOT EXISTS citas (" +
                        "id INTEGER PRIMARY KEY AUTOINCREMENT, " +
                        "paciente_id INTEGER NOT NULL, " +
                        "paciente_nombre TEXT NOT NULL, " +
                        "paciente_documento TEXT NOT NULL, " +
                        "paciente_telefono TEXT NOT NULL, " +
                        "fecha TEXT NOT NULL, " +
                        "hora TEXT NOT NULL, " +
                        "motivo TEXT NOT NULL, " +
                        "FOREIGN KEY (paciente_id) REFERENCES pacientes(id)" +
                        ")"
        );
    }
}
