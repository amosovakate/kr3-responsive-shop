package main

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"time"
)

// Структура заказа (поля должны совпадать с тем, что отправляет JS)
type Order struct {
	Name    string `json:"name"`
	Phone   string `json:"phone"`
	Email   string `json:"email"`
	Address string `json:"address"`
	Comment string `json:"comment"` // <--- ДОБАВИТЬ ЭТО
	Total   string `json:"total"`
}


func main() {
	// 1. Раздаем статические файлы (HTML, CSS, JS, картинки)
	fs := http.FileServer(http.Dir("./"))
	http.Handle("/", fs)

	// 2. API для приема заказов
	http.HandleFunc("/api/order", handleOrder)

	fmt.Println("Сервер запущен! Откройте http://localhost:8080")
	http.ListenAndServe(":8080", nil)
}

func handleOrder(w http.ResponseWriter, r *http.Request) {
	// Разрешаем только POST запросы
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	// Читаем тело запроса
	body, err := io.ReadAll(r.Body)
	if err != nil {
		http.Error(w, "Error reading body", http.StatusBadRequest)
		return
	}

	// Парсим JSON
	var order Order
	if err := json.Unmarshal(body, &order); err != nil {
		http.Error(w, "Invalid JSON", http.StatusBadRequest)
		return
	}

	// Формируем строку для записи в файл
	logEntry := fmt.Sprintf("[%s] Заказ: %s | Тел: %s | Адрес: %s | Комментарий: %s | Сумма: %s руб.\n",
		time.Now().Format("2006-01-02 15:04:05"),
		order.Name, order.Phone, order.Address, order.Comment, order.Total)

	// Дописываем в файл orders.txt
	f, err := os.OpenFile("orders.txt", os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0644)
	if err != nil {
		http.Error(w, "Error opening file", http.StatusInternalServerError)
		return
	}
	defer f.Close()

	if _, err := f.WriteString(logEntry); err != nil {
		http.Error(w, "Error writing file", http.StatusInternalServerError)
		return
	}

	// Отвечаем браузеру, что всё ок
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	w.Write([]byte(`{"status":"success","message":"Заказ сохранен"}`))
}