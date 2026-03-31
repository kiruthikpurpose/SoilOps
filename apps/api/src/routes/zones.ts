import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const router = Router();

router.get('/:zoneId/vitality', async (req, res) => {
  const { zoneId } = req.params;
  
  const currentScore = await prisma.vitalityScore.findFirst({
    where: { zoneId },
    orderBy: { timestamp: 'desc' }
  });

  const history = await prisma.vitalityScore.findMany({
    where: { zoneId },
    orderBy: { timestamp: 'asc' },
    take: 30
  });

  res.json({ currentScore, history });
});

router.get('/:zoneId/sensors', async (req, res) => {
    const { zoneId } = req.params;
    const devices = await prisma.device.findMany({ where: { zoneId } });
    const deviceIds = devices.map(d => d.id);
    
    const readings = await prisma.soilReading.findMany({
        where: { deviceId: { in: deviceIds } },
        orderBy: { timestamp: 'desc' },
        take: 50
    });
    res.json(readings);
});

export default router;
