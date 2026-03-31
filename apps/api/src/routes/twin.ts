import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { DigitalTwin } from '../services/digital_twin';

const prisma = new PrismaClient();
const router = Router();

router.post('/simulate', async (req, res) => {
  const { zoneId, actionName } = req.body;
  try {
    const scenario = await DigitalTwin.simulateIntervention(zoneId, actionName);
    res.json(scenario);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:zoneId/restorations', async (req, res) => {
  const { zoneId } = req.params;
  const plans = await prisma.restorationPlan.findMany({
    where: { zoneId, status: 'RECOMMENDED' }
  });
  res.json(plans);
});

export default router;
