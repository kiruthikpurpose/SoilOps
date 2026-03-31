import { Router } from 'express';
import { CarbonCalculator } from '../services/carbon_calculator';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const router = Router();

router.get('/:zoneId', async (req, res) => {
  const { zoneId } = req.params;
  try {
    const metrics = await CarbonCalculator.calculateZoneCarbon(zoneId);
    res.json(metrics);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/farm/:farmId', async (req, res) => {
  const { farmId } = req.params;
  try {
    const zones = await prisma.soilZone.findMany({ where: { farmId } });
    
    let totalTons = 0;
    let totalValue = 0;
    let combinedReadiness = 0;

    for (const z of zones) {
      const metrics = await CarbonCalculator.calculateZoneCarbon(z.id);
      totalTons += metrics.totalSequesteredTons;
      totalValue += metrics.valueUsd;
      combinedReadiness += metrics.readinessScore;
    }

    res.json({
      totalSequesteredTons: totalTons,
      valueUsd: totalValue,
      readinessScore: zones.length > 0 ? combinedReadiness / zones.length : 0,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
