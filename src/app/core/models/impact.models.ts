export type InsightSeverity = "info" | "warning" | "critical";

export interface ImpactInsight {
  id: string;
  title: string;
  description: string;
  evidence: string[];
  recommendation: string;
  severity: InsightSeverity;
  city?: string;
  recipientIds: string[];
}

export interface ImpactBreakdown {
  label: string;
  portions: number;
  value: number;
}

export interface MonthlyImpact {
  label: string;
  portions: number;
  previousLabel: string;
  previousPortions: number;
  changePercent: number | null;
}

export interface ImpactDashboardData {
  portionsSaved: number;
  savingsTnd: number;
  activeMerchants: number;
  activeAssociations: number;
  completedReservations: number;
  monthly: MonthlyImpact;
  cities: ImpactBreakdown[];
  categories: ImpactBreakdown[];
  merchants: ImpactBreakdown[];
  insights: ImpactInsight[];
  updatedAt: string;
}

export interface DonationMatch {
  associationId: string;
  associationName: string;
  reason: string;
}

export interface SimulationTimelineEvent {
  id: string;
  at: string;
  type: string;
  title: string;
  detail: string;
}

export type SimulationPhase = "idle" | "running" | "completed" | "failed";

export interface SimulationState {
  phase: SimulationPhase;
  events: SimulationTimelineEvent[];
  offerId?: string;
  reservationId?: string;
  match?: DonationMatch;
  portionsSaved: number;
  savingsTnd: number;
  error?: string;
}
