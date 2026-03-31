/*
 * SoilOps Edge Gateway - V1.1
 * Receives LoRa packets from Stake Nodes, caches them, 
 * and pushes to SoilOps Cloud over 4G/GSM or WiFi.
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// Mock LoRa/Cloud libraries
#include "LoRa_Proxy.h"

// Configuration
const char* WIFI_SSID = "Farm_Network";
const char* WIFI_PASS = "securepassword";
const char* SOILOPS_API_URL = "https://api.soilops.cloud/ingest";

const String GATEWAY_ID = "GW-FARM-01";

#define LED_PIN 2

std::vector<String> packetCache;

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, HIGH);
  
  Serial.println("SoilOps Gateway Booting...");
  
  // Initialize LoRa to listen for stakes
  if (!LoRaProxy.begin(868E6)) { // 868 MHz for Europe/India compliant bands typically
    Serial.println("LoRa Init Failed.");
    while (1);
  }

  connectNetwork();
  digitalWrite(LED_PIN, LOW);
}

void loop() {
  // Listen for incoming packets from the field
  String packet = LoRaProxy.checkForPackets();
  
  if (packet.length() > 0) {
    Serial.println("Received packet from Stake:");
    Serial.println(packet);
    
    // Add Gateway Metadata
    StaticJsonDocument<1024> doc;
    DeserializationError error = deserializeJson(doc, packet);
    
    if (!error) {
      doc["gatewayId"] = GATEWAY_ID;
      doc["rssi"] = LoRaProxy.packetRssi();
      
      String enrichedPacket;
      serializeJson(doc, enrichedPacket);
      packetCache.push_back(enrichedPacket);
    }
  }
  
  // Every 30 seconds or if cache is large, flush to cloud
  static unsigned long lastFlush = 0;
  if (millis() - lastFlush > 30000 && !packetCache.empty()) {
    flushToCloud();
    lastFlush = millis();
  }
}

void connectNetwork() {
  Serial.print("Connecting to Network: ");
  Serial.println(WIFI_SSID);
  
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if(WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi Connected.");
  } else {
    Serial.println("\nWiFi Failed - Falling back to Internal LTE Module (Simulated).");
  }
}

void flushToCloud() {
  if (WiFi.status() != WL_CONNECTED) {
    connectNetwork();
    if (WiFi.status() != WL_CONNECTED) return; // Keep in cache
  }

  Serial.println("Flushing payload cache to SoilOps Cloud...");
  
  // Construct array payload
  StaticJsonDocument<2048> batchDoc;
  JsonArray array = batchDoc.to<JsonArray>();
  
  for(String const& p : packetCache) {
    StaticJsonDocument<512> tempObj;
    deserializeJson(tempObj, p);
    array.add(tempObj);
  }

  String payload;
  serializeJson(batchDoc, payload);
  
  HTTPClient http;
  http.begin(SOILOPS_API_URL);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("Authorization", "Bearer gw-secret-token");
  
  int httpResponseCode = http.POST(payload);
  
  if (httpResponseCode == 200 || httpResponseCode == 201) {
    Serial.println("Successfully flushed cache.");
    packetCache.clear();
  } else {
    Serial.printf("Error syncing to cloud. HTTP Code: %d\n", httpResponseCode);
  }
  
  http.end();
}
