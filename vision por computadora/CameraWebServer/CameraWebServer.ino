#include <Arduino.h>
#include "esp_camera.h"
#include <WiFi.h>
#include "esp_system.h"
#include "esp_wifi.h"

// ===========================
// Select camera model in board_config.h
// ===========================
#include "board_config.h"

// ===========================
// CALIDAD DE IMAGEN (ajusta aquí)
// Resolución: FRAMESIZE_VGA (640x480) | FRAMESIZE_SVGA (800x600) | FRAMESIZE_XGA (1024x768)
// Calidad JPEG: menor número = mejor imagen y más peso (8 a 15 recomendado)
// ===========================
#define RES_INICIAL   FRAMESIZE_SVGA
#define CALIDAD_JPEG  10

// ===========================
// Red propia de la ESP32-CAM (modo AP, no necesita router)
// La contraseña debe tener mínimo 8 caracteres
// ===========================
const char *ap_ssid = "VibrEyes";
const char *ap_password = "12345678";

void startCameraServer();
void setupLedFlash();

void setup() {
  

  Serial.begin(115200);
  Serial.setDebugOutput(false);
  Serial.println();

  // Diagnóstico: por qué se reinició la placa
  esp_reset_reason_t rr = esp_reset_reason();
  const char *txt = "otro";
  if (rr == ESP_RST_POWERON) txt = "encendido normal";
  else if (rr == ESP_RST_SW) txt = "reinicio por software";
  else if (rr == ESP_RST_PANIC) txt = "CRASH (panic)";
  else if (rr == ESP_RST_INT_WDT || rr == ESP_RST_TASK_WDT || rr == ESP_RST_WDT) txt = "watchdog (se colgó)";
  else if (rr == ESP_RST_BROWNOUT) txt = "BROWNOUT (falta de corriente)";
  Serial.printf("RESET: %s (%d)\n", txt, (int)rr);

  camera_config_t config;
  config.ledc_channel = LEDC_CHANNEL_0;
  config.ledc_timer = LEDC_TIMER_0;
  config.pin_d0 = Y2_GPIO_NUM;
  config.pin_d1 = Y3_GPIO_NUM;
  config.pin_d2 = Y4_GPIO_NUM;
  config.pin_d3 = Y5_GPIO_NUM;
  config.pin_d4 = Y6_GPIO_NUM;
  config.pin_d5 = Y7_GPIO_NUM;
  config.pin_d6 = Y8_GPIO_NUM;
  config.pin_d7 = Y9_GPIO_NUM;
  config.pin_xclk = XCLK_GPIO_NUM;
  config.pin_pclk = PCLK_GPIO_NUM;
  config.pin_vsync = VSYNC_GPIO_NUM;
  config.pin_href = HREF_GPIO_NUM;
  config.pin_sccb_sda = SIOD_GPIO_NUM;
  config.pin_sccb_scl = SIOC_GPIO_NUM;
  config.pin_pwdn = PWDN_GPIO_NUM;
  config.pin_reset = RESET_GPIO_NUM;
  config.xclk_freq_hz = 20000000;
  config.frame_size = RES_INICIAL;
  config.pixel_format = PIXFORMAT_JPEG;  // for streaming
  //config.pixel_format = PIXFORMAT_RGB565; // for face detection/recognition
  config.grab_mode = CAMERA_GRAB_WHEN_EMPTY;
  config.fb_location = CAMERA_FB_IN_PSRAM;
  config.jpeg_quality = 12;
  config.fb_count = 1;

  // if PSRAM IC present, init with UXGA resolution and higher JPEG quality
  //                      for larger pre-allocated frame buffer.
  if (config.pixel_format == PIXFORMAT_JPEG) {
    if (psramFound()) {
      config.jpeg_quality = CALIDAD_JPEG;
      config.fb_count = 2;
      config.grab_mode = CAMERA_GRAB_LATEST;
    } else {
      // Limit the frame size when PSRAM is not available
      config.frame_size = FRAMESIZE_SVGA;
      config.fb_location = CAMERA_FB_IN_DRAM;
    }
  } else {
    // Best option for face detection/recognition
    config.frame_size = FRAMESIZE_240X240;
#if CONFIG_IDF_TARGET_ESP32S3
    config.fb_count = 2;
#endif
  }

#if defined(CAMERA_MODEL_ESP_EYE)
  pinMode(13, INPUT_PULLUP);
  pinMode(14, INPUT_PULLUP);
#endif

  // camera init
  esp_err_t err = esp_camera_init(&config);
  if (err != ESP_OK) {
    Serial.printf("Camera init failed with error 0x%x", err);
    return;
  }

  sensor_t *s = esp_camera_sensor_get();
  // initial sensors are flipped vertically and colors are a bit saturated
  if (s->id.PID == OV3660_PID) {
    s->set_vflip(s, 1);        // flip it back
    s->set_brightness(s, 1);   // up the brightness just a bit
    s->set_saturation(s, -2);  // lower the saturation
  }
  // drop down frame size for higher initial frame rate
  if (config.pixel_format == PIXFORMAT_JPEG) {
    s->set_framesize(s, RES_INICIAL);
  }

#if defined(CAMERA_MODEL_M5STACK_WIDE) || defined(CAMERA_MODEL_M5STACK_ESP32CAM)
  s->set_vflip(s, 1);
  s->set_hmirror(s, 1);
#endif

#if defined(CAMERA_MODEL_ESP32S3_EYE)
  s->set_vflip(s, 1);
#endif

// Setup LED FLash if LED pin is defined in camera_pins.h
#if defined(LED_GPIO_NUM)
  setupLedFlash();
#endif

  // Ajustes de sensor para la mejor imagen posible (OV2640)
  s->set_gain_ctrl(s, 1);
  s->set_gainceiling(s, GAINCEILING_8X);  // menos ruido que 16X
  s->set_exposure_ctrl(s, 1);
  s->set_aec2(s, 1);        // exposición automática avanzada
  s->set_ae_level(s, 1);
  s->set_whitebal(s, 1);
  s->set_awb_gain(s, 1);
  s->set_wb_mode(s, 0);     // balance de blancos automático
  s->set_bpc(s, 1);         // corrige píxeles negros defectuosos
  s->set_wpc(s, 1);         // corrige píxeles blancos defectuosos
  s->set_raw_gma(s, 1);
  s->set_lenc(s, 1);        // corrige oscurecimiento de las esquinas
  s->set_dcw(s, 1);
  s->set_contrast(s, 1);
  s->set_saturation(s, 0);

  // ---- Modo punto de acceso ----
  WiFi.mode(WIFI_AP);
  WiFi.softAP(ap_ssid, ap_password, 11, 0, 1);  // canal 11, 1 solo cliente
  WiFi.setTxPower(WIFI_POWER_19_5dBm);
  esp_wifi_set_bandwidth(WIFI_IF_AP, WIFI_BW_HT20);  // 20 MHz: más estable en 2.4 GHz saturado
  WiFi.setSleep(false);

  Serial.println("");
  Serial.print("AP activo: ");
  Serial.println(ap_ssid);

  startCameraServer();

  Serial.print("Camera Ready! Conectate al WiFi '");
  Serial.print(ap_ssid);
  Serial.print("' y abre http://");
  Serial.println(WiFi.softAPIP());
}

void loop() {
  // Todo lo hace el servidor web en otra tarea; aquí solo un latido para diagnóstico
  Serial.printf("up %lus | heap libre %u\n", millis() / 1000, ESP.getFreeHeap());
  delay(5000);
}