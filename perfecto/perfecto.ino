class Sensor {
  private:
    int trigPin, echoPin;  
  public:
    Sensor(int tPin, int ePin) {
      trigPin = tPin; echoPin = ePin;
      pinMode(trigPin, OUTPUT);
      pinMode(echoPin, INPUT);
    }

    float Distancia() {
      digitalWrite(trigPin, LOW);
      delayMicroseconds(2);
      digitalWrite(trigPin, HIGH);
      delayMicroseconds(10);
      digitalWrite(trigPin, LOW);
      long duration = pulseIn(echoPin, HIGH, 30000);
      if (duration == 0) return 999;
      return duration * 0.034 / 2;
    }
};

// ── Rango de la progresión (cm) ───────────────────────────────────────────────
const float DIST_CERCA = 50;    // <= esto: patrón máximo (igual al original)
const float DIST_LEJOS = 160;   // > esto: no vibra

class Vibrador {
  private:
    int pin;
    bool activo = false;
    int paso = 0;
    int totalPasos = 0;
    unsigned long tOn = 0, tOff = 0, pausa = 0;
    unsigned long tAnterior = 0;
    unsigned long intervalo = 0;

  public:
    Vibrador(int p) {
      pin = p;
      pinMode(pin, OUTPUT);
    }

    // Progresión continua: t = 0 (lejos) -> 1 (cerca)
    void activar(float d) {
      if (activo) return;
      float t = (DIST_LEJOS - d) / (DIST_LEJOS - DIST_CERCA);
      if (t < 0) t = 0;
      if (t > 1) t = 1;

      int pulsos = 1 + (int)(t * 7 + 0.5);   // 1 -> 8 pulsos
      tOn    = 30  + (unsigned long)(t * 50); // 30 -> 80 ms encendido
      tOff   = 120 - (unsigned long)(t * 60); // 120 -> 60 ms apagado
      pausa  = 350 - (unsigned long)(t * 300);// 350 -> 50 ms de descanso entre ráfagas

      totalPasos = pulsos * 2;
      paso = 0;
      activo = true;
    }

    bool estaActivo() { return activo; }

    void update() {
      unsigned long ahora = millis();
      if (!activo) { digitalWrite(pin, LOW); return; }
      if (ahora - tAnterior < intervalo) return;
      tAnterior = ahora;

      if (paso >= totalPasos) {
        digitalWrite(pin, LOW);
        activo = false;
        return;
      }
      bool encender = (paso % 2 == 0);
      digitalWrite(pin, encender ? HIGH : LOW);
      if (encender)                    intervalo = tOn;
      else if (paso == totalPasos - 1) intervalo = pausa;  // último apagado = descanso
      else                             intervalo = tOff;
      paso++;
    }
};

// ── Pines ─────────────────────────────────────────────────────────────────────
Sensor sensor1(7, 5);
Sensor sensor2(3, 9);
Vibrador vibrador1(13);
Vibrador vibrador2(12);

unsigned long tSensor1 = 0;
unsigned long tSensor2 = 50;
const unsigned long INTERVALO_SENSOR = 100;

void setup() {
  Serial.begin(9600);
}

void loop() {
  unsigned long ahora = millis();

  if (ahora - tSensor1 >= INTERVALO_SENSOR) {
    tSensor1 = ahora;
    if (!vibrador1.estaActivo()) {
      float d1 = sensor1.Distancia();
      Serial.print("S1: "); Serial.println(d1);
      if (d1 <= DIST_LEJOS) vibrador1.activar(d1);
    }
  }

  if (ahora - tSensor2 >= INTERVALO_SENSOR) {
    tSensor2 = ahora;
    if (!vibrador2.estaActivo()) {
      float d2 = sensor2.Distancia();
      Serial.print("S2: "); Serial.println(d2);
      if (d2 <= DIST_LEJOS) vibrador2.activar(d2);
    }
  }

  vibrador1.update();
  vibrador2.update();
}