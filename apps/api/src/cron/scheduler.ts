import cron from 'node-cron';
import { processDailyCarbonRollup, runSoilVitalityAudit } from './jobs';

/**
 * SoilOps Background Scheduler
 * Orchestrates heavy lifting tasks without blocking ingestion threads.
 */
export class SoilScheduler {
  static init() {
    console.log('🌱 SoilOps Scheduler Initialized...');

    // Run every day at midnight (Carbon Reporting)
    cron.schedule('0 0 * * *', async () => {
      console.log('[CRON] Running daily carbon sequestration rollup...');
      await processDailyCarbonRollup();
    });

    // Run every 6 hours (Vitality Audit)
    cron.schedule('0 */6 * * *', async () => {
      console.log('[CRON] Executing multi-field vitality audit...');
      await runSoilVitalityAudit();
    });

    // Low-priority cleanup every Sunday at 3 AM
    cron.schedule('0 3 * * 0', async () => {
      console.log('[CRON] Performing system logs cleanup...');
    });
  }
}
