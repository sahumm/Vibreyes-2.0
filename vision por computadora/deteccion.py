"""
VibrEyes 2.0 - Objetos + color de semáforo + voz
ESP32-CAM (modo AP) -> YOLOv8n -> bocina

Instalar (Fedora):
  sudo dnf install espeak-ng

Teclas:  q = salir
"""
import queue
import subprocess
import threading
import time
import urllib.request

import cv2
import numpy as np
from ultralytics import YOLO

ESP = "http://192.168.4.1"
STREAM_URL = ESP + ":81/stream"
CONF_MIN = 0.45
IMG_SIZE = 416
MOSTRAR_VENTANA = True  # en la Raspberry sin pantalla: False
REPETIR_OBJ_S = 6       # no repetir el mismo objeto/zona antes de esto
REPETIR_SEM_S = 8       # repetir el color del semáforo cada tanto

# Calidad de imagen de la ESP32 (se aplica al arrancar este script)
# framesize: 7 = HVGA, 8 = VGA (640x480), 9 = SVGA (800x600), 10 = XGA (1024x768)
# calidad JPEG: menor numero = mejor imagen y mas peso (4 a 63)
FRAMESIZE, CALIDAD = 9, 10

NOMBRES = {
    "person": "persona", "bicycle": "bicicleta", "car": "coche",
    "motorcycle": "moto", "bus": "camión", "truck": "camioneta",
    "stop sign": "señal de alto", "bench": "banca", "chair": "silla",
    "dog": "perro", "cat": "gato", "fire hydrant": "hidrante",
    "potted plant": "planta", "backpack": "mochila", "suitcase": "maleta",
}
DONDE = {"izquierda": "a la izquierda", "centro": "al frente", "derecha": "a la derecha"}


# ---------------- Voz ----------------
class Voz:
    def __init__(self):
        self.q = queue.Queue(maxsize=3)
        self.proc = None
        threading.Thread(target=self._loop, daemon=True).start()

    def decir(self, texto, urgente=False):
        print("[voz]", texto)
        if urgente:
            while not self.q.empty():
                try:
                    self.q.get_nowait()
                except queue.Empty:
                    break
            if self.proc and self.proc.poll() is None:
                self.proc.terminate()
        try:
            self.q.put_nowait(texto)
        except queue.Full:
            pass

    def _loop(self):
        while True:
            texto = self.q.get()
            try:
                self.proc = subprocess.Popen(["espeak-ng", "-v", "es", "-s", "150", texto])
                self.proc.wait()
            except FileNotFoundError:
                print("Falta espeak-ng: sudo dnf install espeak-ng")
                time.sleep(5)


# ---------------- Cámara ----------------
class Camara:
    """Lector MJPEG manual: sin buffer de FFmpeg, solo guarda el ultimo frame."""

    def __init__(self, url):
        self.url, self.frame, self.ok = url, None, True
        self.id, self.lock = 0, threading.Lock()
        self.recibidos, self.t0, self.fps_cam = 0, time.time(), 0.0
        threading.Thread(target=self._loop, daemon=True).start()

    def _loop(self):
        while self.ok:
            s = None
            try:
                s = urllib.request.urlopen(self.url, timeout=5)
                buf = b""
                n = 0
                print("Stream conectado")
                while self.ok:
                    buf += s.read(4096)
                    a = buf.find(b"\xff\xd8")
                    b = buf.find(b"\xff\xd9", a + 2) if a != -1 else -1
                    if a != -1 and b != -1:
                        jpg, buf = buf[a:b + 2], buf[b + 2:]
                        f = cv2.imdecode(np.frombuffer(jpg, np.uint8), cv2.IMREAD_COLOR)
                        if f is None:
                            continue
                        n += 1
                        with self.lock:
                            self.frame, self.id = f, self.id + 1
                        self.recibidos += 1
                        if self.recibidos % 3 == 0:
                            self.fps_cam = 3 / (time.time() - self.t0)
                            self.t0 = time.time()
                    elif len(buf) > 500_000:  # basura, reinicia
                        buf = b""
            except Exception as e:
                print(f"Stream caido tras {n if 'n' in locals() else 0} frames:", e)
                time.sleep(2)
            finally:
                if s is not None:
                    try:
                        s.close()
                    except Exception:
                        pass

    def leer(self):
        with self.lock:
            return (None, 0) if self.frame is None else (self.frame.copy(), self.id)


def pedir(ruta):
    return urllib.request.urlopen(ESP + ruta, timeout=5).read()


# ---------------- Color de semáforo ----------------
def color_semaforo(recorte):
    if recorte.size == 0:
        return None
    hsv = cv2.cvtColor(cv2.resize(recorte, (32, 64)), cv2.COLOR_BGR2HSV)
    h, s, v = cv2.split(hsv)
    vivo = (s > 90) & (v > 150)  # píxeles con color e iluminados
    cuentas = {
        "rojo": int((vivo & ((h < 10) | (h > 170))).sum()),
        "amarillo": int((vivo & (h >= 15) & (h <= 35)).sum()),
        "verde": int((vivo & (h >= 40) & (h <= 95)).sum()),
    }
    color, n = max(cuentas.items(), key=lambda kv: kv[1])
    return color if n >= 8 else None


def aplicar_calidad():
    """Fija resolucion y calidad en la ESP32 antes de abrir el stream."""
    for ruta in (f"/control?var=framesize&val={FRAMESIZE}",
                 f"/control?var=quality&val={CALIDAD}"):
        try:
            pedir(ruta)
        except Exception as e:
            print("No pude aplicar", ruta, e)
    time.sleep(0.5)


# ---------------- Principal ----------------
def zona(xc, ancho):
    if xc < ancho / 3:
        return "izquierda"
    if xc > 2 * ancho / 3:
        return "derecha"
    return "centro"


def main():
    modelo = YOLO("yolov8n.pt")
    aplicar_calidad()
    cam, voz = Camara(STREAM_URL), Voz()
    dicho = {}                      # (nombre, zona) -> última vez que se dijo
    sem_color, sem_t = None, 0.0    # último color de semáforo dicho
    ultimo_id = -1

    while True:
        frame, fid = cam.leer()
        if frame is None or fid == ultimo_id:
            # sin frame nuevo: igual hay que atender la ventana (si no, se congela)
            if MOSTRAR_VENTANA and cv2.waitKey(5) & 0xFF == ord("q"):
                break
            if not MOSTRAR_VENTANA:
                time.sleep(0.005)
            continue
        ultimo_id = fid

        res = modelo(frame, imgsz=IMG_SIZE, conf=CONF_MIN, verbose=False)[0]
        h, w = frame.shape[:2]
        ahora = time.time()
        candidatos = []  # (área, mensaje)

        for caja in res.boxes:
            clase = modelo.names[int(caja.cls[0])]
            x1, y1, x2, y2 = map(int, caja.xyxy[0])
            etiqueta = clase

            if clase == "traffic light":
                color = color_semaforo(frame[max(y1, 0):y2, max(x1, 0):x2])
                etiqueta = f"semaforo {color or '?'}"
                if color != sem_color or ahora - sem_t > REPETIR_SEM_S:
                    msg = f"Semáforo en {color}" if color else "Semáforo, no distingo el color"
                    voz.decir(msg, urgente=True)
                    sem_color, sem_t = color, ahora
            elif clase in NOMBRES:
                z = zona((x1 + x2) / 2, w)
                etiqueta = f"{NOMBRES[clase]} {z}"
                if ahora - dicho.get((clase, z), 0) > REPETIR_OBJ_S:
                    candidatos.append(((x2 - x1) * (y2 - y1), clase, z))
            else:
                continue

            cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
            cv2.putText(frame, etiqueta, (x1, max(y1 - 6, 12)),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 1)

        if candidatos:  # solo el objeto más grande (el más cercano, aprox.)
            _, clase, z = max(candidatos)
            voz.decir(f"{NOMBRES[clase]} {DONDE[z]}")
            dicho[(clase, z)] = ahora

        if MOSTRAR_VENTANA:
            cv2.putText(frame, f"cam {cam.fps_cam:.1f} fps", (8, 20),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 255), 2)
            cv2.imshow("VibrEyes", frame)
            k = cv2.waitKey(1) & 0xFF
            if k == ord("q"):
                break
        else:
            time.sleep(0.01)

    cam.ok = False
    cv2.destroyAllWindows()


if __name__ == "__main__":
    main()