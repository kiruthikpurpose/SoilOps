import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { VitalityEngine } from '../services/vitality_engine';

const prisma = new PrismaClient();
const router = Router();

router.post('/', async (req, res) => {
  try {
    const { deviceId, physical, biological } = req.body;
    
    const reading = await prisma.soilReading.create({
      data: {
        deviceId,
        moisture: physical.moisture,
        temperature: physical.temperature,
        ph: physical.ph,
        ec: physical.ec,
        microbialVoltammetry: biological.microbialVolt,
        bioAcousticFreq: biological.bioAcousticFreq,
        gasVocLevel: biological.gasVocPpm,
      }
    });

    const device = await prisma.device.findUnique({ where: { id: deviceId } });
    if (device && device.zoneId) {
       VitalityEngine.evaluateZone(device.zoneId).catch(console.error);
    }
    res.status(201).json({ success: true, readingId: reading.id });
  } catch (error) {
    console.error('Ingestion error:', error);
    res.status(500).json({ success: false, error: 'Failed to ingest data' });
  }
});

export default router;
