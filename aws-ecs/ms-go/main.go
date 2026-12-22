package main

import (
	"database/sql"
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"github.com/gorilla/mux"
	_ "modernc.org/sqlite"
)

// Plan representa un plan disponible para la venta.
type Plan struct {
	ID          int64   `json:"id"`
	Nombre      string  `json:"nombre"`
	Descripcion string  `json:"descripcion"`
	Precio      float64 `json:"precio"`
}

// Compra representa la compra de un plan por parte de un usuario.
type Compra struct {
	ID      int64  `json:"id"`
	PlanID  int64  `json:"planId"`
	Usuario string `json:"usuario"`
	Fecha   string `json:"fecha"`
}

const dbPath = "/app/data/plans.db"

var db *sql.DB

func main() {
	if err := os.MkdirAll(filepath.Dir(dbPath), 0o755); err != nil {
		log.Fatalf("no se pudo crear el directorio de datos: %v", err)
	}

	var err error
	db, err = sql.Open("sqlite", dbPath)
	if err != nil {
		log.Fatalf("no se pudo abrir la base de datos: %v", err)
	}
	defer db.Close()

	if err := db.Ping(); err != nil {
		log.Fatalf("no se pudo conectar a la base de datos: %v", err)
	}

	if err := initSchema(db); err != nil {
		log.Fatalf("no se pudo inicializar el esquema: %v", err)
	}

	router := mux.NewRouter()
	router.HandleFunc("/health", healthHandler).Methods(http.MethodGet)
	router.HandleFunc("/plans", createPlanHandler).Methods(http.MethodPost)
	router.HandleFunc("/plans", listPlansHandler).Methods(http.MethodGet)
	router.HandleFunc("/plans/{id}/purchase", purchasePlanHandler).Methods(http.MethodPost)
	router.HandleFunc("/purchases", listPurchasesHandler).Methods(http.MethodGet)

	addr := ":8003"
	log.Printf("servidor escuchando en %s", addr)
	if err := http.ListenAndServe(addr, router); err != nil {
		log.Fatalf("error iniciando el servidor: %v", err)
	}
}

func initSchema(db *sql.DB) error {
	schema := `
	CREATE TABLE IF NOT EXISTS plans (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		nombre TEXT NOT NULL,
		descripcion TEXT NOT NULL,
		precio REAL NOT NULL
	);
	CREATE TABLE IF NOT EXISTS purchases (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		plan_id INTEGER NOT NULL,
		usuario TEXT NOT NULL,
		fecha TEXT NOT NULL,
		FOREIGN KEY (plan_id) REFERENCES plans(id)
	);
	`
	_, err := db.Exec(schema)
	return err
}

func writeJSON(w http.ResponseWriter, status int, payload interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if payload != nil {
		_ = json.NewEncoder(w).Encode(payload)
	}
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]string{"error": message})
}

func healthHandler(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

type createPlanRequest struct {
	Nombre      string  `json:"nombre"`
	Descripcion string  `json:"descripcion"`
	Precio      float64 `json:"precio"`
}

func createPlanHandler(w http.ResponseWriter, r *http.Request) {
	var req createPlanRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "cuerpo de la solicitud invalido")
		return
	}

	req.Nombre = strings.TrimSpace(req.Nombre)
	req.Descripcion = strings.TrimSpace(req.Descripcion)

	if req.Nombre == "" {
		writeError(w, http.StatusBadRequest, "el campo 'nombre' es obligatorio")
		return
	}
	if req.Descripcion == "" {
		writeError(w, http.StatusBadRequest, "el campo 'descripcion' es obligatorio")
		return
	}
	if req.Precio <= 0 {
		writeError(w, http.StatusBadRequest, "el campo 'precio' debe ser mayor a 0")
		return
	}

	result, err := db.Exec(
		"INSERT INTO plans (nombre, descripcion, precio) VALUES (?, ?, ?)",
		req.Nombre, req.Descripcion, req.Precio,
	)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "no se pudo registrar el plan")
		return
	}

	id, err := result.LastInsertId()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "no se pudo obtener el id del plan creado")
		return
	}

	plan := Plan{ID: id, Nombre: req.Nombre, Descripcion: req.Descripcion, Precio: req.Precio}
	writeJSON(w, http.StatusCreated, plan)
}

func listPlansHandler(w http.ResponseWriter, r *http.Request) {
	rows, err := db.Query("SELECT id, nombre, descripcion, precio FROM plans ORDER BY id")
	if err != nil {
		writeError(w, http.StatusInternalServerError, "no se pudo obtener la lista de planes")
		return
	}
	defer rows.Close()

	plans := make([]Plan, 0)
	for rows.Next() {
		var p Plan
		if err := rows.Scan(&p.ID, &p.Nombre, &p.Descripcion, &p.Precio); err != nil {
			writeError(w, http.StatusInternalServerError, "error leyendo los planes")
			return
		}
		plans = append(plans, p)
	}

	writeJSON(w, http.StatusOK, plans)
}

type purchaseRequest struct {
	Usuario string `json:"usuario"`
}

func getPlanByID(id int64) (*Plan, error) {
	var p Plan
	err := db.QueryRow("SELECT id, nombre, descripcion, precio FROM plans WHERE id = ?", id).
		Scan(&p.ID, &p.Nombre, &p.Descripcion, &p.Precio)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}
	return &p, nil
}

func purchasePlanHandler(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	planID, err := strconv.ParseInt(vars["id"], 10, 64)
	if err != nil {
		writeError(w, http.StatusBadRequest, "el id del plan debe ser numerico")
		return
	}

	var req purchaseRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "cuerpo de la solicitud invalido")
		return
	}

	req.Usuario = strings.TrimSpace(req.Usuario)
	if req.Usuario == "" {
		writeError(w, http.StatusBadRequest, "el campo 'usuario' es obligatorio")
		return
	}

	plan, err := getPlanByID(planID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "no se pudo verificar el plan")
		return
	}
	if plan == nil {
		writeError(w, http.StatusNotFound, "el plan solicitado no existe")
		return
	}

	fecha := time.Now().UTC().Format(time.RFC3339)
	result, err := db.Exec(
		"INSERT INTO purchases (plan_id, usuario, fecha) VALUES (?, ?, ?)",
		plan.ID, req.Usuario, fecha,
	)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "no se pudo registrar la compra")
		return
	}

	id, err := result.LastInsertId()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "no se pudo obtener el id de la compra creada")
		return
	}

	compra := Compra{ID: id, PlanID: plan.ID, Usuario: req.Usuario, Fecha: fecha}
	writeJSON(w, http.StatusCreated, compra)
}

func listPurchasesHandler(w http.ResponseWriter, r *http.Request) {
	rows, err := db.Query("SELECT id, plan_id, usuario, fecha FROM purchases ORDER BY id")
	if err != nil {
		writeError(w, http.StatusInternalServerError, "no se pudo obtener la lista de compras")
		return
	}
	defer rows.Close()

	purchases := make([]Compra, 0)
	for rows.Next() {
		var c Compra
		if err := rows.Scan(&c.ID, &c.PlanID, &c.Usuario, &c.Fecha); err != nil {
			writeError(w, http.StatusInternalServerError, "error leyendo las compras")
			return
		}
		purchases = append(purchases, c)
	}

	writeJSON(w, http.StatusOK, purchases)
}
