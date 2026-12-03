import { Component, EventEmitter, Input, Output } from "@angular/core";
import {
  Reservation,
  ReservationStatus,
} from "../../../core/models/foodloop.models";
@Component({
  selector: "app-reservation-card",
  templateUrl: "./reservation-card.component.html",
})
export class ReservationCardComponent {
  @Input({ required: true }) reservation!: Reservation;
  @Input() canManage = false;
  @Output() change = new EventEmitter<{
    reservation: Reservation;
    status: ReservationStatus;
  }>();
}
