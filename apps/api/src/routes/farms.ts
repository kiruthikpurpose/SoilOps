import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const router = Router();

router.get('/:userId', async (req, res) => {
  const { userId } = req.params;
  const farms = await prisma.farm.findMany({
    where: { userId },
    include: { zones: true }
  });
  res.json(farms);
});

export default router;
