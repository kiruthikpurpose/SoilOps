import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

const API_URL = process.env.API_URL || 'http://localhost:3001/api/ingest';

const DEVICES = [
  { id: 'STK-001', type: 'STAKE_NODE', zone: 'ZONE-A' },
  { id: 'STK-002', type: 'STAKE_NODE', zone: 'ZONE-A' },
  { id: 'STK-003', type: 'STAKE_NODE', zone: 'ZONE-B' },
];

function randomFloat(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

// 5% chance of simulating a sudden biological collapse or pathogen strike (Anomaly)
function isAnomaly() {
  return Math.random() > 0.95; 
}

function generatePayload(device: any) {
  const isHealthy = device.zone === 'ZONE-A';
  const anomalyStrike = isAnomaly();

  return {
    deviceId: device.id,
    type: device.type,
    battery: randomFloat(80, 100),
    physical: {
      moisture: isHealthy ? randomFloat(60, 75) : randomFloat(25, 40),
      temperature: anomalyStrike ? randomFloat(30, 35) : randomFloat(22, 28),
      ph: isHealthy ? randomFloat(6.5, 7.2) : randomFloat(5.0, 5.8),
      ec: isHealthy ? randomFloat(1.2, 1.8) : randomFloat(0.4, 0.8),
    },
    biological: {
      // If anomaly strikes, microbial volts crash and VOC spikes
      microbialVolt: anomalyStrike ? randomFloat(0, 5) : (isHealthy ? randomFloat(80, 150) : randomFloat(10, 30)),
      bioAcousticFreq: anomalyStrike ? randomFloat(0, 10) : (isHealthy ? randomFloat(150, 400) : randomFloat(20, 80)),
      gasVocPpm: anomalyStrike ? randomFloat(2000, 5000) : (isHealthy ? randomFloat(100, 300) : randomFloat(800, 1200)),
    }
  };
}

async function runSimulator() {
  console.log(`Starting Advanced SoilOps Simulator with Anomaly Injection. Target: ${API_URL}`);
  
  setInterval(async () => {
    for (const dev of DEVICES) {
      const payload = generatePayload(dev);
      try {
        await axios.post(API_URL, payload);
        if (payload.biological.gasVocPpm > 2000) {
            console.log(`[ANOMALY DETECTED] Simulated biocollapse sent for ${dev.id}`);
        }
      } catch (err: any) {
        // Mute errors if API isn't up
      }
    }
  }, 5000); 
}

runSimulator();
