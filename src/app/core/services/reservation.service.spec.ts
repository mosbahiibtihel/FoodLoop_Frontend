import { apiUrl } from "../config/api.config";
import { TestBed } from "@angular/core/testing";
import {
  HttpClientTestingModule,
  HttpTestingController,
} from "@angular/common/http/testing";
import { MockStore, provideMockStore } from "@ngrx/store/testing";
import { FoodListing, User } from "../models/foodloop.models";
import { selectListings } from "../store/foodloop.selectors";
import { ReservationService } from "./reservation.service";

describe("ReservationService order flow", () => {
  let service: ReservationService;
  let http: HttpTestingController;
  const listing: FoodListing = {
    id: "offer-order-test",
    restaurantId: "shop-1",
    merchantId: "merchant-1",
    merchantName: "Restaurant test",
    title: "Panier du jour",
    description: "Surplus frais",
    category: "Boulangerie",
    initialQuantity: 5,
    availableQuantity: 5,
    priceOriginal: 8,
    priceReduced: 4,
    expiryDate: new Date(Date.now() + 86_400_000).toISOString(),
    pickupStartTime: "17:00",
    pickupEndTime: "19:00",
    location: "Monastir",
    status: "available",
    createdAt: new Date().toISOString(),
  };
  const citizen: User = {
    id: "citizen-1",
    name: "Amira",
    email: "amira@example.test",
    role: "citizen",
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        provideMockStore({
          selectors: [{ selector: selectListings, value: [listing] }],
        }),
      ],
    });
    service = TestBed.inject(ReservationService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it("validates local stock and submits the complete order for atomic API processing", async () => {
    const result = service.createForUser(listing.id, 2, citizen, {
      pickupName: "Amira",
      pickupPhone: "20123456",
      pickupTime: "17:30",
    });
    await Promise.resolve();
    const created = http.expectOne(apiUrl("/reservations"));
    expect(created.request.method).toBe("POST");
    expect(created.request.body).toEqual(
      jasmine.objectContaining({
        listingId: listing.id,
        quantity: 2,
        totalPrice: 8,
        pickupName: "Amira",
        pickupPhone: "20123456",
        pickupTime: "17:30",
        status: "pending",
      }),
    );
    created.flush({ ...created.request.body, id: "reservation-order-test" });
    expect((await result).id).toBe("reservation-order-test");
  });

  it("rejects an order larger than the available stock before making HTTP calls", async () => {
    await expectAsync(
      service.createForUser(listing.id, 6, citizen),
    ).toBeRejectedWithError("Quantité indisponible.");
    http.expectNone(() => true);
  });
});
