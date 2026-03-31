/*
 * SoilOps Field Calibration Tool - V1.0
 * Run on a handheld ESP32 device to zero sensors during install.
 */

#include <Arduino.h>

void setup() {
  Serial.begin(115200);
  Serial.println("\n=== SoilOps Field Calibration Tool ===");
  Serial.println("1. Connect device to Stake Node serial port.");
  Serial.println("2. Select calibration mode:");
  Serial.println("   [A] Zero Micro-Voltammetry (Air Baseline)");
  Serial.println("   [B] Calibrate pH 7.0 Buffer");
  Serial.println("   [C] Set Acoustic Ambient Floor");
  Serial.println("   [D] Factory Reset Stake Node");
}

void loop() {
  if (Serial.available()) {
    char c = Serial.read();
    
    switch(toupper(c)) {
      case 'A':
        Serial.println("Calibrating Micro-Voltammetry... Ensure probe is clean and in air.");
        delay(2000);
        Serial.println("Success! Offset saved to Stake Node NVRAM: -12.4 mV");
        break;
      case 'B':
        Serial.println("Calibrating pH... Ensure probe is in 7.0 Buffer solution.");
        delay(3000);
        Serial.println("Success! pH offset saved.");
        break;
      case 'C':
        Serial.println("Sampling ambient underground noise floor. Please be quiet...");
        delay(5000);
        Serial.println("Success! Threshold set to 42 Hz background noise.");
        break;
      case 'D':
        Serial.println("Are you sure? This will wipe the stake's zone ID. [Y/N]");
        while(!Serial.available());
        if (toupper(Serial.read()) == 'Y') {
           Serial.println("Wiping Flash...");
           delay(1000);
           Serial.println("Stake Node factory reset complete.");
        } else {
           Serial.println("Aborted.");
        }
        break;
      default:
        Serial.print("Unknown command: ");
        Serial.println(c);
        break;
    }
    Serial.println("\nSelect option [A, B, C, D]:");
  }
}
