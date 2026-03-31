import { AIService } from '../src/services/ai';
import { ReportService } from '../src/services/reports';

describe('SoilOps API Services', () => {
  test('AIService should identify irrigation intent', async () => {
    const result = await AIService.processVoiceIntent('Should I water the field?');
    expect(result.intent).toBe('IRRIGATION_QUERY');
    expect(result.advice).toContain('Zone B');
  });

  test('ReportService should generate CSV with headers', async () => {
    const csv = await ReportService.generateCSV('farm-123');
    expect(csv).toContain('Timestamp,Zone,Moisture');
  });
});
