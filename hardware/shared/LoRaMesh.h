#ifndef LORA_MESH_H
#define LORA_MESH_H

#include <LoRa.h>
#include <map>

/**
 * SoilOps LoRa Mesh Routing
 * Implements a simplified AODV-style mesh for multi-hop sensor data relay.
 */
class SoilMesh {
public:
    struct MeshPacket {
        uint8_t sourceId;
        uint8_t destId;
        uint8_t hopCount;
        char payload[200];
    };

    static void init(int nodeId) {
        _nodeId = nodeId;
        Serial.printf("LoRa Mesh Init: Node %d\n", nodeId);
    }

    static void broadcast(const char* data) {
        MeshPacket p;
        p.sourceId = _nodeId;
        p.destId = 0; // Gateway
        p.hopCount = 0;
        strncpy(p.payload, data, 200);
        
        LoRa.beginPacket();
        LoRa.write((uint8_t*)&p, sizeof(p));
        LoRa.endPacket();
        Serial.println("Mesh Packet Broadcasted");
    }

    static void handleReceive(int packetSize) {
        if (packetSize == 0) return;
        
        MeshPacket p;
        LoRa.readBytes((uint8_t*)&p, sizeof(p));

        if (p.destId == _nodeId || p.destId == 0) {
            Serial.printf("Packet received from %d (Hop: %d)\n", p.sourceId, p.hopCount);
            // If we are a relay node and skip is needed:
            if (_isRelay && p.destId != _nodeId) {
                p.hopCount++;
                LoRa.beginPacket();
                LoRa.write((uint8_t*)&p, sizeof(p));
                LoRa.endPacket();
                Serial.println("Packet Relayed");
            }
        }
    }

private:
    static int _nodeId;
    static bool _isRelay;
};

int SoilMesh::_nodeId = 0;
bool SoilMesh::_isRelay = true;

#endif
