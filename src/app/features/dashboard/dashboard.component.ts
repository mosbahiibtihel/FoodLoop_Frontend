import { Component, signal } from "@angular/core";
import { Store } from "@ngrx/store";
import { ToastrService } from "ngx-toastr";
import {
  ImpactDashboardData,
  ImpactInsight,
} from "../../core/models/impact.models";
import { DashboardService } from "../../core/services/dashboard.service";
import { ImpactAiService } from "../../core/services/impact-ai.service";
import { NotificationService } from "../../core/services/notification.service";
import { selectUser } from "../../core/store/foodloop.selectors";

@Component({
  selector: "app-dashboard",
  templateUrl: "./dashboard.component.html",
})
export class DashboardComponent {
  readonly analytics$ = this.dashboard.analytics$;
  readonly user$ = this.store.select(selectUser);
  readonly aiText = signal("");
  readonly aiModel = signal("");
  readonly aiError = signal("");
  readonly aiLoading = signal(false);

  constructor(
    private dashboard: DashboardService,
    private store: Store,
    private notifications: NotificationService,
    private toast: ToastrService,
    private ai: ImpactAiService,
  ) {}

  maxValue(rows: ImpactDashboardData["cities"]): number {
    return Math.max(0, ...rows.map((row) => row.value));
  }
  barWidth(value: number, ...others: number[]): number {
    const max = Math.max(0, ...others);
    return max > 0
      ? Math.max(value > 0 ? 4 : 0, Math.round((value / max) * 100))
      : 0;
  }
  severityLabel(insight: ImpactInsight): string {
    return insight.severity === "critical"
      ? "Action immédiate"
      : insight.severity === "warning"
        ? "À surveiller"
        : "Tendance";
  }

  async runAiAnalysis(data: ImpactDashboardData): Promise<void> {
    this.aiLoading.set(true);
    this.aiError.set("");
    this.aiText.set("");
    const facts = {
      portionsSaved: data.portionsSaved,
      savingsTnd: data.savingsTnd,
      activeMerchants: data.activeMerchants,
      activeAssociations: data.activeAssociations,
      monthly: data.monthly,
      cities: data.cities.slice(0, 5),
      categories: data.categories.slice(0, 5),
      merchants: data.merchants.slice(0, 5),
      operationalSignals: data.insights.map(
        ({ title, evidence, recommendation, severity, city }) => ({
          title,
          evidence,
          recommendation,
          severity,
          city,
        }),
      ),
    };
    try {
      const result = await this.ai.analyze(facts);
      this.aiText.set(result.text);
      this.aiModel.set(result.model);
    } catch (error) {
      this.aiError.set(
        (error as { error?: { message?: string } })?.error?.message ??
          "L’analyste de règles explique déjà les alertes; vérifiez que le service IA est configuré pour la génération libre.",
      );
    } finally {
      this.aiLoading.set(false);
    }
  }

  async sendPriority(insight: ImpactInsight): Promise<void> {
    if (!insight.recipientIds.length) return;
    try {
      await Promise.all(
        insight.recipientIds.map((id) =>
          this.notifications.create(
            id,
            `[Prioritaire] ${insight.title}. ${insight.recommendation}`,
            "admin",
          ),
        ),
      );
      this.toast.success(
        `${insight.recipientIds.length} notification(s) envoyée(s).`,
      );
    } catch {
      this.toast.error(
        "Impossible d’envoyer les notifications. Vérifiez JSON Server.",
      );
    }
  }
}
