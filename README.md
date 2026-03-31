<div align="center">
  <h1>SoilOps</h1>
  <p><b>AI-Powered Operating System for Living Soil Regeneration</b></p>
  <p>
    <a href="#problem">The Problem</a> •
    <a href="#solution">Our Solution</a> •
    <a href="#architecture">Architecture</a> •
    <a href="#getting-started">Getting Started</a>
  </p>
  <p>
    <i>Listen to the soil. Diagnose the problem. Restore the life.</i>
  </p>
</div>

<hr/>

## 🌍 The Problem: Biological Collapse
Agriculture today suffers not from a lack of chemical inputs, but from the collapse of the most critical metric: **Living Soil Biology**. Modern practices treat the earth as a sterile synthetic sponge, completely ignoring microbial engines that dictate water retention, disease resistance, and true fertility. Unseen degradation means farmers overcompensate with excessive nitrogen and phosphorus, driving down profitability and increasing carbon emissions.

## 💡 The Solution: SoilOps
SoilOps is an **Internet of Living Soil**. It transforms invisible below-ground ecosystems into measurable, intelligent, and actionable digital insights. 

Using highly affordable edge hardware, SoilOps ingests **Multi-Modal Bio-Sensing** data:
- 🎙️ **Bio-Acoustics**: Micro-listening proxies capturing root tearing and aggregate porosity shifts.
- ⚡ **Microbial Voltammetry**: Direct electrochemical measurement of bacterial energy exchange.
- 🌫️ **Digital Nose (VOC)**: Captures pathogen stress and organic decomposition markers.
- 💧 **Classical Physics**: High-resolution moisture, temperature, and pH.

We feed this telemetry into a **Digital Twin engine** that outputs a unified 0-100 `VitalityScore`, projecting the actual living health of your soil and prescribing biological regeneration paths over blanket chemical fixes.

---

## 🏗️ Architecture Overview

SoilOps is built as an enterprise-grade monorepo targeting hyper-scalable deployments. 

```mermaid
graph TD
    subgraph "Field Hardware Layer (Smart Stakes)"
        S[Stake Node ESP32] --> |SPI/I2C| Sensors[Moisture, Volt, VOC, Acoustic]
        S --> |LoRa| GW[Gateway ESP32]
    end
    
    subgraph "SoilOps Cloud (Node/Prisma)"
        GW --> |GSM/WiFi API| API[API Ingestion Service]
        SIM[Device Simulator] --> API
        API --> DB[(PostgreSQL / SQLite)]
        API --> |Scoring| AI[Vitality Scoring Engine]
        API --> |Simulation| TWIN[Digital Twin Engine]
    end

    subgraph "Farmer Operations"
        FE[Next.js Dashboard App] --> API
        FE --> |Scenario Testing| TWIN
    end
```
*(View the detailed architecture flow in `docs/diagrams/architecture.mermaid`)*

### Codebase Organization
- `apps/web`: Farmer Dashboard & UI (Next.js 15, Tailwind, Shadcn, Recharts)
- `apps/api`: REST Ingestion, Vitality Score ML heuristic, Digital Twin models (Express, TS)
- `apps/device-simulator`: Virtual field network generating realistic degraded vs. healthy sensor data (Node.js)
- `hardware/*`: Authentic C++ `*.ino` scripts for the core ESP32 Smart Stake, the LoRa Gateway, and the Field Calibration serial tool.
- `prisma/`: Database configurations and demo seeding.

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v18+)
- NPM or PNPM

### 2. Quickstart Environment Setup
Clone the repo and configure the environment:
```bash
git clone https://github.com/Startups/SoilOps.git
cd SoilOps
npm install
```

### 3. Initialize the Digital Twin Database
SoilOps uses Prisma. By default, it runs on SQLite for instantaneous zero-config booting.
```bash
# Generate the client, build the DB schema, and seed demo farms
npx prisma generate
npx prisma db push --accept-data-loss
npm run db:seed
```

### 4. Boot the Ecosystem
From the root directory, launch the API, Dashboard, and Field Simulator in parallel:

**Terminal 1 (Backend API):**
```bash
npm run dev --workspace=apps/api
# Running on http://localhost:3001
```

**Terminal 2 (Hardware Simulation):**
```bash
npm run start --workspace=apps/device-simulator
# Pushes multi-modal biometric payloads every 5 seconds to the API
```

**Terminal 3 (Farmer UI):**
```bash
npm run dev --workspace=apps/web
# Launching the premium green-tech dashboard on http://localhost:3000
```

---

## 📱 Product Capabilities

### 1. Soil Vitality Dashboard
Synthesizes massive streams of complex biological and physical data into an instantly readable `0-100` vitality score per field zone.

### 2. Precision Digital Twin Simulation
Don't guess with $10,000 of input materials. SoilOps' Digital Twin allows agronomists to dial-in varying inputs ("Apply 2T Compost vs NPK 10-10-10") and simulate the 6-month biological impact curve on the soil structure.

### 3. Edge Micro-Services
True hardware resilience. The `.ino` codebase demonstrates off-grid cache-and-flush operations with battery management routing over LoRa frequencies.

--- 

## 🛡️ License
Commercially Proprietary - SoilOps Inc. All rights reserved.
