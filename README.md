# VibrEyes 2.0

Lentes asistivos para personas con discapacidad visual. Detectan obstáculos y objetos del entorno y avisan al usuario con **vibración** y **voz**.

- Autor: Sahu (Bitplasm Studio), San Luis Potosí, México
- Concurso: CNPyPE / DGETI 2027 (prototipo tecnológico), registro **27-AT2378**
- Versión anterior (1.0): solo sensores ultrasónicos, registro 26-AT4373 (CBTis 131)

## Contexto para IA (leer primero)

Si eres una IA ayudando con este repo, esto es lo esencial:

- Es un **prototipo físico** con dos partes que se comunican: firmware de microcontrolador (C++/Arduino) y visión por computadora (Python).
- El usuario final es una persona ciega o con baja visión. **La latencia y la claridad de la alerta importan más que la precisión fina.**
- El proyecto se desarrolla y prueba en una **laptop con Fedora Linux**. La Raspberry Pi del producto final **aún no existe**, así que no asumir hardware que no está listo.
- Lenguaje de trabajo: **español**. Comentarios y mensajes en español.
- Respuestas deseadas: directas, técnicas y accionables; sin relleno.

## Qué hace

1. **Sensores ultrasónicos (2) + vibradores (2):** miden distancia y vibran. A larga distancia, pulsos breves que aumentan gradualmente al acercarse; a corta distancia, el patrón original (continuo/rápido).
2. **ESP32-CAM:** transmite video por WiFi (modo AP) a la laptop.
3. **Visión por computadora (OpenCV, posiblemente YOLO):**
   - Detecta objetos y los **nombra por la bocina**.
   - Detecta el **color del semáforo** y lo dice en voz alta.
   - Señales y obstáculos no convencionales (objetivo del informe).

## Arquitectura

```
[2 sensores ultrasónicos] -> [Arduino] -> [2 vibradores]

[ESP32-CAM + base ESP32-CAM-MB] --WiFi (AP)--> [Laptop: Python + OpenCV] --> [Bocina / voz]
        (alimentada por pila)                    (a futuro: Raspberry Pi)
```

Objetivo final: todo **inalámbrico**, sin cable de contacto directo, con la Raspberry Pi integrada.

## Estructura del repo

> Descripción inferida por nombre de carpeta. **[VERIFICAR]** cada línea.

| Ruta | Contenido |
|------|-----------|
| `camara.py` | Recibe el stream de la ESP32-CAM y corre la detección [VERIFICAR] |
| `vision por computadora/` | Código de detección de objetos y semáforos [VERIFICAR] |
| `perfecto/` | Firmware Arduino (`perfecto.ino`): ultrasónicos + vibración [VERIFICAR] |
| `pagina_vibreyes/` | Sitio web del proyecto [VERIFICAR] |

## Stack

- **Firmware:** Arduino / C++
- **Visión:** Python, OpenCV, MediaPipe, YOLO (en evaluación)
- **Hardware:** ESP32-CAM (+ ESP32-CAM-MB), Arduino, 2x HC-SR04 (o similar) [VERIFICAR modelo], 2 motores vibradores, Raspberry Pi (pendiente)
- **Web:** HTML/CSS/JS

## Decisiones tomadas (no reabrir sin razón)

- **OCR descartado:** la lectura de texto fallaba demasiado. Se prioriza la mejor calidad de imagen posible de la ESP32-CAM para objetos y semáforos.
- **Vibración:** antes las distancias casi no se distinguían; se rediseñó para que lejos = pulsos breves y gradualmente más intensos al acercarse. El patrón de cerca se conserva.
- **Pruebas en laptop primero**, Raspberry Pi después.

## Cómo correrlo

> Completar con los comandos reales.

```bash
# 1. Cargar el firmware
#    Abrir perfecto/perfecto.ino en Arduino IDE y subir a la placa

# 2. Conectar la laptop al WiFi (AP) de la ESP32-CAM
#    SSID / IP: [COMPLETAR]

# 3. Correr la visión
pip install opencv-python mediapipe   # + dependencias de voz/YOLO [COMPLETAR]
python camara.py
```

## Estado actual

- [x] Sensores ultrasónicos + vibración funcionando (v1.0)
- [ ] Stream estable de ESP32-CAM por WiFi
- [ ] Detección de objetos con voz
- [ ] Detección de color de semáforo con voz
- [ ] Migración a Raspberry Pi
- [ ] Montaje final inalámbrico con batería

## Pendientes / problemas conocidos

- Calidad de imagen de la ESP32-CAM (limitante principal)
- Latencia del stream por WiFi
- [COMPLETAR con bugs reales]

## Licencia

[COMPLETAR]
