import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class CarbonCalculator {
  
  /**
   * Estimates sequestered carbon based on historical vitality scores.
   * Higher vitality = more life = more carbon locked in microbial biomass.
   */
  static async calculateZoneCarbon(zoneId: string) {
    const history = await prisma.vitalityScore.findMany({
      where: { zoneId },
      orderBy: { timestamp: 'asc' },
      take: 90
    });

    if (!history.length) return { totalSequesteredTons: 0, valueUsd: 0, readinessScore: 0 };

    // Baseline calculation roughly based on score persistence over time
    let carbonPoints = 0;
    for (const h of history) {
      if (h.score > 60) carbonPoints += (h.score - 60) * 0.05; 
      else carbonPoints -= (60 - h.score) * 0.02; // Degraded soil respires carbon
    }

    // Convert proxy points to metric tons per hectare approximation
    const totalSequesteredTons = Math.max(0, carbonPoints);
    const valueUsd = totalSequesteredTons * 25.50; // Approximated carbon credit market price
    
    // 0-100 score for readiness to issue a verified carbon credit
    const readinessScore = Math.min(100, (history.filter(h => h.score > 75).length / history.length) * 150);

    return { totalSequesteredTons, valueUsd, readinessScore };
  }
}
