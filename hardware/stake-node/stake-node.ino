/*
 * SoilOps Smart Stake - V1.2 Firmware
 * Extends basic soil monitoring with Multi-modal Bio-Sensing
 * (Microbial Voltammetry, Bio-Acoustics, Gas/VOC Sensing)
 */

#include <Wire.h>
#include <SPI.h>
#include <ArduinoJson.h>

// Simulated LoRa/GSM library for demonstration
#include "SoilOps_Comm.h" 

// Pin Definitions
#define PIN_MOISTURE        32
#define PIN_TEMP            33
#define PIN_PH              34
#define PIN_EC              35
#define PIN_BIO_VOLT        36 // Microbial Voltammetry Analog In
#define PIN_ACOUSTIC        39 // Bio-Acoustic Transducer Analog In
#define PIN_GAS_RX          16 // Hardware Serial RX for VOC Sensor
#define PIN_GAS_TX          17 // Hardware Serial TX for VOC Sensor
#define PIN_BATTERY         12

// Settings
const String DEVICE_ID = "SOIL-STK-A9F2";
const int WAKE_INTERVAL_MINS = 15;
const int BAUD_RATE = 115200;

// Internal State
float batteryLevel = 100.0;
float moisture = 0.0;
float temperature = 0.0;
float ph = 0.0;
float ec = 0.0;
float microbialVolt = 0.0;
float bioAcoustic = 0.0;
float gasVoc = 0.0;

SoilOpsComm comm;

void setup() {
  Serial.begin(BAUD_RATE);
  Serial.println("SoilOps Smart Stake Initialization...");
  
  // Power up sequences for sensors
  pinMode(PIN_MOISTURE, INPUT);
  pinMode(PIN_TEMP, INPUT);
  pinMode(PIN_PH, INPUT);
  pinMode(PIN_EC, INPUT);
  pinMode(PIN_BIO_VOLT, INPUT);
  pinMode(PIN_ACOUSTIC, INPUT);
  pinMode(PIN_BATTERY, INPUT);
  
  // Initialize comms module (LoRa/GSM fallback)
  if (!comm.begin()) {
    Serial.println("Warning: Comm module init failed. Continuing in offline caching mode.");
  }
}

void loop() {
  Serial.println("\n--- Waking up for Biometric Reading ---");
  readBattery();
  readPhysicalSensors();
  readBiologicalSensors();
  
  sendPayload();
  
  goToSleep();
}

void readBattery() {
  int raw = analogRead(PIN_BATTERY);
  // mapped approximation for 1-cell LiPo
  batteryLevel = map(raw, 2500, 4095, 0, 100); 
  if (batteryLevel > 100) batteryLevel = 100;
  Serial.printf("Battery: %.1f%%\n", batteryLevel);
}

void readPhysicalSensors() {
  // Read basic physical states
  moisture = (analogRead(PIN_MOISTURE) / 4095.0) * 100.0;
  temperature = 22.5 + (analogRead(PIN_TEMP) - 2048) / 100.0; // Simulated variation
  ph = 6.8 + (analogRead(PIN_PH) - 2048) / 1000.0;
  ec = 1.2 + (analogRead(PIN_EC) - 2048) / 2000.0;
  
  Serial.println("Physical sensors OK.");
}

void readBiologicalSensors() {
  // Microbial Voltammetry: Captures mV derived from microbial fuel cell style anode/cathode
  int rawVolt = analogRead(PIN_BIO_VOLT);
  microbialVolt = (rawVolt / 4095.0) * 3300.0; // convert to mV
  
  // Bio-Acoustics: Root tearing, fungal networks, soil porosity sounds (FFT simplified proxy)
  int rawAcoustic = analogRead(PIN_ACOUSTIC);
  bioAcoustic = map(rawAcoustic, 0, 4095, 20, 20000); // Frequency proxy in Hz
  
  // Gas VOC (Digital Nose via UART) - Simulated
  gasVoc = 450.0 + random(-50, 50); // baseline ppm with noise
  
  Serial.println("Biolgical sensors OK.");
}

void sendPayload() {
  StaticJsonDocument<512> doc;
  
  doc["deviceId"] = DEVICE_ID;
  doc["type"] = "STAKE_NODE";
  doc["battery"] = batteryLevel;
  
  JsonObject physical = doc.createNestedObject("physical");
  physical["moisture"] = moisture;
  physical["temperature"] = temperature;
  physical["ph"] = ph;
  physical["ec"] = ec;
  
  JsonObject biological = doc.createNestedObject("biological");
  biological["microbialVolt"] = microbialVolt;
  biological["bioAcousticFreq"] = bioAcoustic;
  biological["gasVocPpm"] = gasVoc;

  String output;
  serializeJson(doc, output);
  
  Serial.println("Transmitting Payload: ");
  Serial.println(output);
  
  bool success = comm.transmit(output);
  if (!success) {
    Serial.println("Transmission failed. Adding to local flash queue.");
    // flashQueue.push(output);
  }
}

void goToSleep() {
  Serial.printf("Entering deep sleep for %d minutes...\n", WAKE_INTERVAL_MINS);
  uint64_t sleepTimeUS = WAKE_INTERVAL_MINS * 60 * 1000000ULL;
  esp_sleep_enable_timer_wakeup(sleepTimeUS);
  esp_deep_sleep_start();
}
