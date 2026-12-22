package main

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"strconv"
	"strings"

	_ "modernc.org/sqlite"
)

var db *sql.DB

type Plan struct {
	ID          int64   `json:"id"`
	Name        string  `json:"name"`
	Description string  `json:"description"`
	Price       float64 `json:"price"`
	Duration    string  `json:"duration"`
}

type Purchase struct {
	ID           int64  `json:"id"`
	PlanID       int64  `json:"plan_id"`
	PlanName     string `json:"plan_name,omitempty"`
	UserName     string `json:"user_name"`
	UserEmail    string `json:"user_email"`
	PurchaseDate string `json:"purchase_date"`
}

func initDB() {
	var err error
	db, err = sql.Open("sqlite", "./plans.db")
	if err != nil {
		log.Fatal(err)
	}

	_, err = db.Exec(`
		CREATE TABLE IF NOT EXISTS plans (
			id          INTEGER PRIMARY KEY AUTOINCREMENT,
			name        TEXT    NOT NULL,
			description TEXT,
			price       REAL    NOT NULL,
			duration    TEXT
		);
		CREATE TABLE IF NOT EXISTS purchases (
			id            INTEGER PRIMARY KEY AUTOINCREMENT,
			plan_id       INTEGER,
			user_name     TEXT NOT NULL,
			user_email    TEXT NOT NULL,
			purchase_date TEXT DEFAULT (datetime('now')),
			FOREIGN KEY (plan_id) REFERENCES plans(id)
		);
	`)
	if err != nil {
		log.Fatal(err)
	}

	// Seed planes iniciales
	var count int
	db.QueryRow("SELECT COUNT(*) FROM plans").Scan(&count)
	if count == 0 {
		db.Exec(`INSERT INTO plans (name, description, price, duration) VALUES
			('Básico',    'Plan básico con funcionalidades esenciales',    9.99,  '1 mes'),
			('Estándar',  'Plan estándar con más características',         19.99, '1 mes'),
			('Premium',   'Plan premium con todas las funcionalidades',    39.99, '1 mes')`)
	}
}

func cors(w http.ResponseWriter) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
	w.Header().Set("Content-Type", "application/json")
}

func handleHealth(w http.ResponseWriter, r *http.Request) {
	cors(w)
	json.NewEncoder(w).Encode(map[string]string{"status": "ok", "service": "go-plans"})
}

func handlePlans(w http.ResponseWriter, r *http.Request) {
	cors(w)
	if r.Method == http.MethodOptions {
		return
	}

	switch r.Method {
	case http.MethodGet:
		rows, err := db.Query("SELECT id, name, description, price, duration FROM plans")
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		defer rows.Close()
		plans := []Plan{}
		for rows.Next() {
			var p Plan
			rows.Scan(&p.ID, &p.Name, &p.Description, &p.Price, &p.Duration)
			plans = append(plans, p)
		}
		json.NewEncoder(w).Encode(plans)

	case http.MethodPost:
		var p Plan
		if err := json.NewDecoder(r.Body).Decode(&p); err != nil {
			http.Error(w, `{"error":"JSON inválido"}`, http.StatusBadRequest)
			return
		}
		result, err := db.Exec(
			"INSERT INTO plans (name, description, price, duration) VALUES (?, ?, ?, ?)",
			p.Name, p.Description, p.Price, p.Duration,
		)
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		p.ID, _ = result.LastInsertId()
		w.WriteHeader(http.StatusCreated)
		json.NewEncoder(w).Encode(p)

	default:
		http.Error(w, `{"error":"Método no permitido"}`, http.StatusMethodNotAllowed)
	}
}

func handlePlanByID(w http.ResponseWriter, r *http.Request) {
	cors(w)
	if r.Method == http.MethodOptions {
		return
	}
	// Extraer ID de la URL /plans/{id}
	parts := strings.Split(r.URL.Path, "/")
	id, err := strconv.ParseInt(parts[len(parts)-1], 10, 64)
	if err != nil {
		http.Error(w, `{"error":"ID inválido"}`, http.StatusBadRequest)
		return
	}

	if r.Method == http.MethodDelete {
		res, err := db.Exec("DELETE FROM plans WHERE id = ?", id)
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		n, _ := res.RowsAffected()
		if n == 0 {
			http.Error(w, `{"error":"Plan no encontrado"}`, http.StatusNotFound)
			return
		}
		json.NewEncoder(w).Encode(map[string]string{"message": "Plan eliminado"})
	}
}

func handlePurchases(w http.ResponseWriter, r *http.Request) {
	cors(w)
	if r.Method == http.MethodOptions {
		return
	}

	switch r.Method {
	case http.MethodGet:
		rows, err := db.Query(`
			SELECT p.id, p.plan_id, COALESCE(pl.name, ''), p.user_name, p.user_email, p.purchase_date
			FROM purchases p
			LEFT JOIN plans pl ON p.plan_id = pl.id`)
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		defer rows.Close()
		purchases := []Purchase{}
		for rows.Next() {
			var p Purchase
			rows.Scan(&p.ID, &p.PlanID, &p.PlanName, &p.UserName, &p.UserEmail, &p.PurchaseDate)
			purchases = append(purchases, p)
		}
		json.NewEncoder(w).Encode(purchases)

	case http.MethodPost:
		var purchase Purchase
		if err := json.NewDecoder(r.Body).Decode(&purchase); err != nil {
			http.Error(w, `{"error":"JSON inválido"}`, http.StatusBadRequest)
			return
		}
		// Verificar que el plan existe
		var planID int64
		err := db.QueryRow("SELECT id FROM plans WHERE id = ?", purchase.PlanID).Scan(&planID)
		if err != nil {
			http.Error(w, `{"error":"Plan no encontrado"}`, http.StatusNotFound)
			return
		}
		result, err := db.Exec(
			"INSERT INTO purchases (plan_id, user_name, user_email) VALUES (?, ?, ?)",
			purchase.PlanID, purchase.UserName, purchase.UserEmail,
		)
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		purchase.ID, _ = result.LastInsertId()
		w.WriteHeader(http.StatusCreated)
		json.NewEncoder(w).Encode(purchase)

	default:
		http.Error(w, `{"error":"Método no permitido"}`, http.StatusMethodNotAllowed)
	}
}

func main() {
	initDB()
	defer db.Close()

	mux := http.NewServeMux()
	mux.HandleFunc("/health", handleHealth)
	mux.HandleFunc("/plans", handlePlans)
	mux.HandleFunc("/plans/", handlePlanByID)
	mux.HandleFunc("/purchases", handlePurchases)

	fmt.Println("Go Plans Service corriendo en :8003")
	log.Fatal(http.ListenAndServe(":8003", mux))
}
