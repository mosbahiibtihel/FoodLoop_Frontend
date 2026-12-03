import { Component, Input } from "@angular/core";
import { ReservationStatus } from "../../../core/models/foodloop.models";
const labels: Record<ReservationStatus, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  rejected: "Refusée",
  cancelled: "Annulée",
  completed: "Collectée",
};
@Component({
  selector: "app-reservation-status-badge",
  templateUrl: "./reservation-status-badge.component.html",
})
export class ReservationStatusBadgeComponent {
  @Input() status: ReservationStatus = "pending";
  get label(): string {
    return labels[this.status];
  }
}
