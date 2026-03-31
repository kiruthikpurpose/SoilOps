import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// In a real startup, this would be an ONNX model or Python microservice.
// For SoilOps demo, we use a heuristic-based mock AI engine.
export class VitalityEngine {
  
  static async evaluateZone(zoneId: string) {
    // 1. Fetch last 10 readings for this zone's devices
    const devices = await prisma.device.findMany({ where: { zoneId } });
    if (!devices.length) return null;

    const deviceIds = devices.map(d => d.id);
    const readings = await prisma.soilReading.findMany({
      where: { deviceId: { in: deviceIds } },
      orderBy: { timestamp: 'desc' },
      take: 10
    });

    if (!readings.length) return null;

    // 2. Average the physical and biological readings
    const avg = readings.reduce((acc, curr) => {
      acc.moisture += curr.moisture;
      acc.temperature += curr.temperature;
      acc.ph += curr.ph;
      acc.ec += curr.ec;
      acc.microbialVoltammetry += curr.microbialVoltammetry;
      acc.gasVocLevel += curr.gasVocLevel;
      return acc;
    }, {
      moisture: 0, temperature: 0, ph: 0, ec: 0, microbialVoltammetry: 0, gasVocLevel: 0
    });

    Object.keys(avg).forEach(key => (avg as any)[key] /= readings.length);

    // 3. Score generation logic based on SoilOps principles
    // High microbial voltage = good (living soil)
    // High VOC gas = stress (pathogens/decomposition)
    let score = 50; // Base score
    
    // Biological modifiers
    if (avg.microbialVoltammetry > 100) score += 20; 
    else if (avg.microbialVoltammetry < 40) score -= 20;

    // Chemical/Stress modifiers
    if (avg.gasVocLevel > 600) score -= 15; // High VOC = anaerobic / stress
    else if (avg.gasVocLevel < 300) score += 10;
    
    // Physical modifiers
    if (avg.moisture > 50 && avg.moisture < 80) score += 10;
    else score -= 10;

    // Bound the score
    score = Math.max(0, Math.min(100, score));

    // Determine class
    let healthClass = 'STRESSED';
    if (score >= 75) healthClass = 'HEALTHY';
    else if (score < 45) healthClass = 'DEGRADED';

    // 4. Record new vitality score
    const newScore = await prisma.vitalityScore.create({
      data: {
        zoneId,
        score,
        healthClass,
        confidence: 88.5,
        trend: 'STABLE', // Could calculate by comparing with previous score
      }
    });

    return newScore;
  }
}
