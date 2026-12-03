import { Component, EventEmitter, Input, Output } from "@angular/core";
import {
  Reservation,
  ReservationStatus,
} from "../../../core/models/foodloop.models";
@Component({
  selector: "app-reservation-actions",
  templateUrl: "./reservation-actions.component.html",
})
export class ReservationActionsComponent {
  @Input({ required: true }) reservation!: Reservation;
  @Input() canManage = false;
  @Output() change = new EventEmitter<ReservationStatus>();
}
