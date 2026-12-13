import json
import os
import sqlite3
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
os.chdir(BASE_DIR)

DB_PATH = "showroom.db"
ADMIN_DEFAULT = {
    "id": "admin-01",
    "name": "Astra Motors Admin",
    "username": "admin",
    "password": "neon@123",
    "email": "admin@astramotors.in",
    "phone": "+91 98765 43210",
    "role": "Showroom Director",
}


def init_db():
    conn = sqlite3.connect(DB_PATH)
    conn.execute("CREATE TABLE IF NOT EXISTS cars (id TEXT PRIMARY KEY, payload TEXT NOT NULL)")
    conn.execute("CREATE TABLE IF NOT EXISTS admin (id TEXT PRIMARY KEY, payload TEXT NOT NULL)")
    conn.commit()
    if conn.execute("SELECT COUNT(*) FROM cars").fetchone()[0] == 0:
        with open("seed_data.json", "r", encoding="utf-8") as f:
            seed = json.load(f)
        for car in seed["products"]:
            safe_car = normalize_car(car)
            conn.execute("INSERT INTO cars (id, payload) VALUES (?, ?)", (safe_car["id"], json.dumps(safe_car)))
        conn.execute("INSERT INTO admin (id, payload) VALUES (?, ?)", (ADMIN_DEFAULT["id"], json.dumps(ADMIN_DEFAULT)))
        conn.commit()
    conn.close()


def normalize_car(car):
    if not isinstance(car, dict):
        return car

    price = float(car.get("price") or 0)
    mileage = float(car.get("mileageValue") or 0)
    fuel = car.get("fuel") or "Petrol"
    body_type = car.get("bodyType") or "SUV"

    normalized = dict(car)
    normalized["price"] = price
    normalized["horsepower"] = float(normalized.get("horsepower") or 0)
    normalized["topSpeed"] = float(normalized.get("topSpeed") or 0)
    normalized["mileageValue"] = mileage
    normalized["fuel"] = fuel
    normalized["bodyType"] = body_type
    normalized["category"] = normalized.get("category") or body_type
    normalized["images"] = normalized.get("images") or ["https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1600&q=80"]
    normalized["interiors"] = normalized.get("interiors") or [
        "https://images.unsplash.com/photo-1549924231-f129b911e442?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1502161254066-6c74afbf07aa?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=1200&q=80",
    ]
    normalized["features"] = normalized.get("features") or ["Premium cabin", "Adaptive drive", "Driver assistance"]

    if not isinstance(normalized.get("priceLabel"), str) or "₹" not in normalized.get("priceLabel", "") or "â" in normalized.get("priceLabel", "") or "Ã" in normalized.get("priceLabel", ""):
        if price >= 10000000:
            normalized["priceLabel"] = f"₹{(price / 10000000):.2f}".replace(".00", "") + " Cr"
        elif price >= 100000:
            normalized["priceLabel"] = f"₹{(price / 100000):.2f}".replace(".00", "") + " Lakh"
        else:
            normalized["priceLabel"] = f"₹{round(price / 1000)}k"

    if not isinstance(normalized.get("mileageLabel"), str) or "â" in normalized.get("mileageLabel", "") or "Ã" in normalized.get("mileageLabel", ""):
        if fuel == "Electric":
            normalized["mileageLabel"] = f"{mileage} km range"
        else:
            normalized["mileageLabel"] = f"{mileage:.1f} km/l" if mileage % 1 else f"{int(mileage)} km/l"

    return normalized


def fetch_cars():
    conn = sqlite3.connect(DB_PATH)
    rows = conn.execute("SELECT payload FROM cars ORDER BY id").fetchall()
    conn.close()
    return [normalize_car(json.loads(row[0])) for row in rows]


def fetch_admin():
    conn = sqlite3.connect(DB_PATH)
    row = conn.execute("SELECT payload FROM admin LIMIT 1").fetchone()
    conn.close()
    return json.loads(row[0]) if row else ADMIN_DEFAULT


def save_admin(payload):
    conn = sqlite3.connect(DB_PATH)
    conn.execute(
        "INSERT INTO admin (id, payload) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET payload = excluded.payload",
        (payload.get("id", ADMIN_DEFAULT["id"]), json.dumps(payload)),
    )
    conn.commit()
    conn.close()


def reset_db():
    conn = sqlite3.connect(DB_PATH)
    conn.execute("DELETE FROM cars")
    conn.execute("DELETE FROM admin")
    conn.commit()
    with open("seed_data.json", "r", encoding="utf-8") as f:
        seed = json.load(f)
    for car in seed["products"]:
        safe_car = normalize_car(car)
        conn.execute("INSERT INTO cars (id, payload) VALUES (?, ?)", (safe_car["id"], json.dumps(safe_car)))
    conn.execute("INSERT INTO admin (id, payload) VALUES (?, ?)", (ADMIN_DEFAULT["id"], json.dumps(ADMIN_DEFAULT)))
    conn.commit()
    conn.close()


class Handler(BaseHTTPRequestHandler):
    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Accept")
        self.end_headers()

    def _send_json(self, payload, status=200):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Accept")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/cars":
            self._send_json(fetch_cars())
            return
        if parsed.path == "/api/admin":
            self._send_json(fetch_admin())
            return
        self._send_json({"status": "ok"}, 200)

    def do_POST(self):
        parsed = urlparse(self.path)
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length) if length else b"{}"
        try:
            body = json.loads(raw.decode("utf-8")) if raw else {}
        except json.JSONDecodeError:
            body = {}

        if parsed.path == "/api/admin":
            admin_payload = body.get("admin") or ADMIN_DEFAULT
            save_admin(admin_payload)
            self._send_json({"status": "saved", "admin": fetch_admin()})
            return

        if parsed.path == "/api/admin/reset":
            reset_db()
            self._send_json({"status": "reset", "cars": fetch_cars(), "admin": fetch_admin()})
            return

        self._send_json({"status": "accepted"}, 202)


if __name__ == "__main__":
    init_db()
    server = ThreadingHTTPServer(("127.0.0.1", 8001), Handler)
    print("Showroom backend running on http://127.0.0.1:8001")
    server.serve_forever()
