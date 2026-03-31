import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const router = Router();

// Dashboard overview
router.get('/overview', async (req, res) => {
  try {
    const activeFarms = await prisma.farm.count();
    const activeDevices = await prisma.device.count({ where: { status: 'ACTIVE' } });
    const offlineDevices = await prisma.device.count({ where: { status: 'OFFLINE' } });
    
    // Calculate global average vitality
    const recentScores = await prisma.vitalityScore.findMany({
       take: 100,
       orderBy: { timestamp: 'desc' }
    });
    const avgScore = recentScores.length ? recentScores.reduce((s, v) => s + v.score, 0) / recentScores.length : 0;

    res.json({
        activeFarms,
        activeDevices,
        offlineDevices,
        globalAverageVitality: avgScore
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Device status list
router.get('/devices', async (req, res) => {
    const devices = await prisma.device.findMany({
        include: { farm: true, zone: true },
        orderBy: { lastSeen: 'desc' }
    });
    res.json(devices);
});

export default router;
