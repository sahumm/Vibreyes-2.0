import cv2
import pytesseract
from ultralytics import YOLO
import numpy as np

# URL del stream de tu ESP32-CAM
STREAM_URL = "http://192.168.100.126:81/stream"

# Cargar modelo YOLO
model = YOLO("yolov8n.pt")

# Usar VideoCapture de OpenCV directamente (más estable)
cap = cv2.VideoCapture(STREAM_URL)

if not cap.isOpened():
    print("No se pudo conectar al stream")
    exit()

print("Conectado al ESP32-CAM. Presiona Q para salir.")

while True:
    ret, frame = cap.read()
    if not ret or frame is None:
        print("Frame vacío, reintentando...")
        continue

    # --- YOLO: detectar objetos ---
    results = model(frame, verbose=False)
    annotated = results[0].plot()

    # --- OCR: leer textos ---
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    texto = pytesseract.image_to_string(gray, config='--psm 6').strip()
    if texto:
        print(f"Texto detectado: {texto}")
        cv2.putText(annotated, "Texto encontrado", (10, 30),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)

    # Mostrar ventana
    cv2.imshow("ESP32-CAM - Deteccion", annotated)

    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()