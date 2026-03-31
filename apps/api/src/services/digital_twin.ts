import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class DigitalTwin {

  // Simulates soil vitality improvement over time based on an intervention
  static async simulateIntervention(zoneId: string, actionName: string) {
    // Look up current score
    const currentScoreLog = await prisma.vitalityScore.findFirst({
        where: { zoneId },
        orderBy: { timestamp: 'desc' }
    });

    let currentScore = currentScoreLog?.score || 50;

    // Simulation Impact Table
    const actionImpacts: Record<string, { delta: number, days: number, cost: number }> = {
      'apply_compost_tea': { delta: +12.5, days: 14, cost: 500 },
      'reduce_npk_50pct': { delta: +5.0, days: 30, cost: -1200 }, // Saves money
      'cover_crop_planting': { delta: +22.0, days: 90, cost: 2000 },
      'full_chemical_burn': { delta: -18.0, days: 7, cost: 3500 }
    };

    const impact = actionImpacts[actionName] || { delta: +2.0, days: 10, cost: 100 };

    const predictedScore = Math.min(100, Math.max(0, currentScore + impact.delta));

    // Store the scenario for the user to review
    const scenario = await prisma.simulationScenario.create({
      data: {
        actionName,
        inputCost: impact.cost,
        predictedScore,
        timeToImpact: impact.days,
      }
    });

    return scenario;
  }
}
