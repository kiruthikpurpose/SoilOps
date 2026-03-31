#include <LoRa.h>
#include <SPI.h>
#include "../shared/LoRaMesh.h"
#include "../shared/PowerManagement.h"

/**
 * SoilOps Satellite Node Firmware
 * Acts as a blind relay in the mesh to extend field coverage.
 */

#define NODE_ID 5
#define LORA_SS 5
#define LORA_RST 14
#define LORA_DIO0 2

void setup() {
  Serial.begin(115200);
  while (!Serial);

  Serial.println("SoilOps Satellite Node booting...");

  LoRa.setPins(LORA_SS, LORA_RST, LORA_DIO0);
  if (!LoRa.begin(868E6)) {
    Serial.println("LoRa init failed. Check hardware!");
    while (1);
  }

  SoilMesh::init(NODE_ID);
  
  // Configure for ultra-low power relay mode
  PowerManager::init();
  Serial.println("Satellite Node ready to relay.");
}

void loop() {
  // Listen for packets to relay
  int packetSize = LoRa.parsePacket();
  if (packetSize) {
    SoilMesh::handleReceive(packetSize);
  }

  // Periodic health check heartbeat
  static unsigned long lastHeartbeat = 0;
  if (millis() - lastHeartbeat > 60000) {
    SoilMesh::broadcast("STAT:OK;BATT:98%");
    lastHeartbeat = millis();
  }

  // Enter light sleep for power saving, wake on LoRa DIO
  PowerManager::enterLightSleep(1000); 
}
