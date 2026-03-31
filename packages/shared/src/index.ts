export interface PhysicalTelemetry {
  moisture: number;
  temperature: number;
  ph: number;
  ec: number;
}

export interface BiologicalTelemetry {
  microbialVolt: number;
  bioAcousticFreq: number;
  gasVocPpm: number;
}

export interface IngestPayload {
  deviceId: string;
  type: string;
  battery: number;
  physical: PhysicalTelemetry;
  biological: BiologicalTelemetry;
}

export type HealthClass = "HEALTHY" | "STRESSED" | "DEGRADED";

export interface VitalityResponse {
  score: number;
  healthClass: HealthClass;
  confidence: number;
  trend: "IMPROVING" | "STABLE" | "DECLINING";
}

export interface CarbonMetrics {
  totalSequesteredTons: number;
  valueUsd: number;
  readinessScore: number;
}
