import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ReactiveFormsModule } from "@angular/forms";
import { RouterModule } from "@angular/router";
import { SharedModule } from "../../shared/shared.module";
import { ReservationsComponent } from "./reservations.component";
import { ReservationCardComponent } from "./components/reservation-card.component";
import { ReservationStatusBadgeComponent } from "./components/reservation-status-badge.component";
import { ReservationActionsComponent } from "./components/reservation-actions.component";
@NgModule({
  declarations: [
    ReservationsComponent,
    ReservationCardComponent,
    ReservationStatusBadgeComponent,
    ReservationActionsComponent,
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    SharedModule,
    RouterModule.forChild([{ path: "", component: ReservationsComponent }]),
  ],
})
export class ReservationsModule {}
