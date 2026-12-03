import { Component } from "@angular/core";
import {
  AbstractControl,
  FormBuilder,
  ValidationErrors,
  Validators,
} from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { Store } from "@ngrx/store";
import { Observable, map, switchMap, tap } from "rxjs";
import { ToastrService } from "ngx-toastr";
import { FoodListing, UserRole } from "../../../core/models/foodloop.models";
import {
  ReservationOrderDetails,
  ReservationService,
} from "../../../core/services/reservation.service";
import {
  selectListings,
  selectUser,
} from "../../../core/store/foodloop.selectors";

@Component({
  selector: "app-listing-details",
  templateUrl: "./listing-details.component.html",
})
export class ListingDetailsComponent {
  private readonly integerValidator = (
    control: AbstractControl,
  ): ValidationErrors | null =>
    Number.isInteger(Number(control.value)) ? null : { integer: true };
  readonly form = this.fb.group({
    quantity: [
      1,
      [Validators.required, Validators.min(1), this.integerValidator],
    ],
    pickupName: ["", [Validators.required, Validators.minLength(2)]],
    pickupPhone: [
      "",
      [Validators.required, Validators.pattern(/^\+?[0-9\s-]{8,16}$/)],
    ],
    pickupTime: ["", Validators.required],
  });
  readonly user$ = this.store.select(selectUser);
  readonly listing$: Observable<FoodListing | undefined> =
    this.route.paramMap.pipe(
      switchMap((params) =>
        this.store
          .select(selectListings)
          .pipe(
            map((listings) =>
              listings.find((listing) => listing.id === params.get("id")),
            ),
          ),
      ),
      tap((listing) => {
        if (!listing) return;
        const quantity = this.form.controls.quantity;
        quantity.setValidators([
          Validators.required,
          Validators.min(1),
          Validators.max(listing.availableQuantity),
          this.integerValidator,
        ]);
        quantity.updateValueAndValidity({ emitEvent: false });
        if (!this.form.controls.pickupTime.value)
          this.form.controls.pickupTime.setValue(listing.pickupStartTime, {
            emitEvent: false,
          });
      }),
    );
  private currentRole: UserRole | null = null;
  submitting = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private store: Store,
    private reservations: ReservationService,
    private toast: ToastrService,
  ) {
    this.user$.subscribe((user) => (this.currentRole = user?.role ?? null));
  }

  userRole(): UserRole | null {
    return this.currentRole;
  }
  canReserve(): boolean {
    return this.currentRole === "citizen" || this.currentRole === "association";
  }
  isExpired(listing: FoodListing): boolean {
    return new Date(listing.expiryDate).getTime() < Date.now();
  }
  totalPrice(listing: FoodListing): number {
    return (
      Number(this.form.controls.quantity.value || 0) * listing.priceReduced
    );
  }

  async reserve(listing: FoodListing): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid || !this.canReserve()) return;
    const value = this.form.getRawValue();
    const quantity = Number(value.quantity);
    if (!Number.isInteger(quantity) || quantity > listing.availableQuantity)
      return;
    if (
      value.pickupTime! < listing.pickupStartTime ||
      value.pickupTime! > listing.pickupEndTime
    ) {
      this.form.controls.pickupTime.setErrors({ outsidePickupWindow: true });
      this.toast.error(
        "Choisissez une heure comprise dans le créneau de retrait.",
      );
      return;
    }
    const details: ReservationOrderDetails = {
      pickupName: value.pickupName!,
      pickupPhone: value.pickupPhone!,
      pickupTime: value.pickupTime!,
    };
    this.submitting = true;
    try {
      await this.reservations.create(listing.id, quantity, details);
      this.toast.success(
        "Réservation enregistrée. Vous la retrouverez dans votre espace.",
      );
      await this.router.navigate(["/reservations"]);
    } catch (error) {
      this.toast.error(
        error instanceof Error ? error.message : "Réservation impossible.",
      );
    } finally {
      this.submitting = false;
    }
  }
}
