import { Component } from "@angular/core";
import { FormBuilder, Validators } from "@angular/forms";
import { Store } from "@ngrx/store";
import { ToastrService } from "ngx-toastr";
import {
  selectReservations,
  selectUser,
} from "../../core/store/foodloop.selectors";
import { ReservationService } from "../../core/services/reservation.service";
import { ReviewService } from "../../core/services/review.service";
import {
  Reservation,
  ReservationStatus,
  User,
} from "../../core/models/foodloop.models";
@Component({
  selector: "app-reservations",
  templateUrl: "./reservations.component.html",
})
export class ReservationsComponent {
  reservations: Reservation[] = [];
  user: User | null = null;
  reviewForm = this.fb.group({
    reservationId: ["", Validators.required],
    rating: [5, Validators.required],
    comment: [""],
  });
  constructor(
    private store: Store,
    private fb: FormBuilder,
    private reservationService: ReservationService,
    private reviewService: ReviewService,
    private toast: ToastrService,
  ) {
    this.store
      .select(selectReservations)
      .subscribe((v) => (this.reservations = v));
    this.store.select(selectUser).subscribe((v) => (this.user = v));
  }
  visibleReservations(): Reservation[] {
    if (!this.user) return [];
    if (this.user.role === "admin") return this.reservations;
    if (this.user.role === "merchant")
      return this.reservations.filter((r) => r.merchantId === this.user!.id);
    return this.reservations.filter((r) => r.citizenId === this.user!.id);
  }
  completedReservations(): Reservation[] {
    return this.visibleReservations().filter((r) => r.status === "completed");
  }
  canReview(): boolean {
    return this.user?.role === "citizen" || this.user?.role === "association";
  }
  async changeStatus(e: {
    reservation: Reservation;
    status: ReservationStatus;
  }): Promise<void> {
    try {
      await this.reservationService.changeStatus(e.reservation.id, e.status);
      this.toast.success("Statut de réservation mis à jour et enregistré.");
    } catch (err) {
      this.toast.error(
        err instanceof Error ? err.message : "Action impossible.",
      );
    }
  }
  async submitReview(): Promise<void> {
    if (this.reviewForm.invalid) return;
    const v = this.reviewForm.getRawValue();
    try {
      await this.reviewService.create(
        v.reservationId!,
        Number(v.rating),
        v.comment || "",
      );
      this.toast.success("Avis enregistré.");
      this.reviewForm.reset({ reservationId: "", rating: 5, comment: "" });
    } catch (e) {
      this.toast.error(e instanceof Error ? e.message : "Avis impossible.");
    }
  }
}
