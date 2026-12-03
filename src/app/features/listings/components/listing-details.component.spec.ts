import { FormBuilder } from "@angular/forms";
import { ActivatedRoute, convertToParamMap, Router } from "@angular/router";
import { of } from "rxjs";
import { FoodListing } from "../../../core/models/foodloop.models";
import { ReservationService } from "../../../core/services/reservation.service";
import { ListingDetailsComponent } from "./listing-details.component";

describe("ListingDetailsComponent reservation form", () => {
  const listing: FoodListing = {
    id: "listing-form-test",
    merchantId: "merchant-1",
    merchantName: "Restaurant test",
    title: "Panier test",
    description: "Surplus de test",
    category: "Boulangerie",
    initialQuantity: 5,
    availableQuantity: 5,
    priceOriginal: 5,
    priceReduced: 2.5,
    expiryDate: "2026-12-01T12:00:00.000Z",
    pickupStartTime: "17:00",
    pickupEndTime: "18:00",
    location: "Monastir",
    status: "available",
    createdAt: "2026-11-27T10:00:00.000Z",
  };

  it("validates the requested quantity against current stock and requires whole numbers", () => {
    const route = {
      paramMap: of(convertToParamMap({ id: listing.id })),
    } as unknown as ActivatedRoute;
    const store = { select: () => of([listing]) };
    const component = new ListingDetailsComponent(
      route,
      {} as Router,
      new FormBuilder(),
      store as any,
      {} as ReservationService,
      {} as any,
    );
    const subscription = component.listing$.subscribe();
    const quantity = component.form.controls.quantity;

    quantity.setValue(6);
    expect(quantity.hasError("max")).toBeTrue();
    quantity.setValue(2.5);
    expect(quantity.hasError("integer")).toBeTrue();
    component.form.patchValue({
      pickupName: "Amira Gharbi",
      pickupPhone: "20123456",
      pickupTime: "17:30",
    });
    quantity.setValue(3);
    expect(component.form.valid).toBeTrue();

    subscription.unsubscribe();
  });
});
