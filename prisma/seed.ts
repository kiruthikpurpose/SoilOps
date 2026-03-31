import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting DB Seed...');

  // 1. Create a Farmer Admin
  const admin = await prisma.user.upsert({
    where: { email: 'farmer@soilops.local' },
    update: {},
    create: {
      email: 'farmer@soilops.local',
      name: 'Ramu Gowda',
      role: 'FARMER',
    },
  });

  // 2. Create a Farm
  const farm = await prisma.farm.create({
    data: {
      name: 'Green Field Organics',
      location: '{\"lat\": 12.9716, \"lng\": 77.5946}', // Bangalore approx
      totalArea: 10.5,
      userId: admin.id,
    },
  });

  console.log(`Created Farm: ${farm.name}`);

  // 3. Create Zones (Healthy, Stressed, Degraded)
  const zoneA = await prisma.soilZone.create({
    data: {
      farmId: farm.id,
      name: 'Zone A - Healthy (Tomato)',
      cropType: 'Tomato',
      soilType: 'Loamy',
      areaSize: 3.5,
    },
  });

  const zoneB = await prisma.soilZone.create({
    data: {
      farmId: farm.id,
      name: 'Zone B - Stressed (Cotton)',
      cropType: 'Cotton',
      soilType: 'Sandy Loam',
      areaSize: 4.0,
    },
  });

  const zoneC = await prisma.soilZone.create({
    data: {
      farmId: farm.id,
      name: 'Zone C - Degraded',
      cropType: 'Fallow',
      soilType: 'Clay',
      areaSize: 3.0,
    },
  });

  // 4. Create Devices
  const dev1 = await prisma.device.create({
    data: {
      id: 'STK-001',
      type: 'STAKE_NODE',
      status: 'ACTIVE',
      farmId: farm.id,
      zoneId: zoneA.id,
      battery: 95.0,
    },
  });

  const dev2 = await prisma.device.create({
    data: {
      id: 'STK-002',
      type: 'STAKE_NODE',
      status: 'ACTIVE',
      farmId: farm.id,
      zoneId: zoneB.id,
      battery: 82.0,
    },
  });

  const gw = await prisma.device.create({
    data: {
      id: 'GW-FARM-01',
      type: 'GATEWAY',
      status: 'ACTIVE',
      farmId: farm.id,
      battery: 100.0,
    },
  });

  // 5. Generate Historical Vitality Scores
  for (let i = 30; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);

    await prisma.vitalityScore.create({
      data: {
        zoneId: zoneA.id,
        score: Math.random() * 10 + 80, // 80-90
        healthClass: 'HEALTHY',
        confidence: 92.5,
        trend: 'STABLE',
        timestamp: d,
      },
    });

    await prisma.vitalityScore.create({
      data: {
        zoneId: zoneB.id,
        score: Math.random() * 15 + 45, // 45-60
        healthClass: 'STRESSED',
        confidence: 88.0,
        trend: 'DECLINING',
        timestamp: d,
      },
    });
  }

  // 6. Restoration Plans
  await prisma.restorationPlan.create({
    data: {
      zoneId: zoneB.id,
      title: 'Regenerate Zone B Biome',
      description: 'Microbial volts are critically low. Apply 300 liters of Jeevamrutha and compost tea to boost fungal network recovery.',
      targetScore: 75.0,
      biologicalFix: 'Bio-Ferment Application',
      status: 'RECOMMENDED',
    },
  });

  console.log('Seed Complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
