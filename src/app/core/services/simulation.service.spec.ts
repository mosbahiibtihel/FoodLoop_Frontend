import { of } from "rxjs";
import {
  FoodListing,
  Notification,
  Reservation,
  Restaurant,
  User,
} from "../models/foodloop.models";
import * as A from "../store/foodloop.actions";
import { SimulationService } from "./simulation.service";

describe("SimulationService", () => {
  it("publishes, reserves, notifies and completes a real service workflow", async () => {
    const merchant: User = {
      id: "merchant-1",
      name: "Commerçant",
      email: "merchant@test.local",
      role: "merchant",
    };
    const association: User = {
      id: "association-1",
      name: "Association",
      email: "association@test.local",
      role: "association",
    };
    const restaurant: Restaurant = {
      id: "restaurant-1",
      name: "Restaurant Monastir",
      category: "Plats",
      city: "Monastir",
      address: "Rue du Centre",
      phone: "000",
      rating: 4,
      reviewCount: 0,
      isActive: true,
      description: "Démo",
      imageUrl: "",
    };
    const listing: FoodListing = {
      id: "simulation-1",
      restaurantId: restaurant.id,
      merchantId: merchant.id,
      merchantName: restaurant.name,
      title: "Couscous tunisien · Démonstration",
      description: "Surplus démo",
      category: "Plats préparés",
      initialQuantity: 15,
      availableQuantity: 15,
      priceOriginal: 5,
      priceReduced: 2.5,
      expiryDate: new Date(Date.now() + 60 * 60_000).toISOString(),
      pickupStartTime: "17:30",
      pickupEndTime: "18:30",
      location: "Monastir",
      status: "available",
      createdAt: new Date().toISOString(),
    };
    const reservation: Reservation = {
      id: "reservation-1",
      listingId: listing.id,
      listingTitle: listing.title,
      merchantId: merchant.id,
      citizenId: association.id,
      citizenName: association.name,
      quantity: 3,
      status: "pending",
      requestedAt: new Date().toISOString(),
    };
    const http = {
      get: jasmine.createSpy().and.returnValue(of([merchant, association])),
    };
    const store = { select: jasmine.createSpy().and.returnValue(of([])) };
    const listings = { create: jasmine.createSpy().and.resolveTo(listing) };
    const reservations = {
      createForUser: jasmine.createSpy().and.resolveTo(reservation),
      changeStatusAs: jasmine.createSpy().and.resolveTo(undefined),
    };
    const notifications = {
      create: jasmine.createSpy().and.callFake(
        async (userId: string, message: string): Promise<Notification> => ({
          id: `notification-${userId}`,
          userId,
          type: "reservation",
          message,
          read: false,
          createdAt: new Date().toISOString(),
        }),
      ),
    };
    const restaurantService = { getAll: () => of([restaurant]) };
    const service = new SimulationService(
      http as any,
      store as any,
      listings as any,
      reservations as any,
      notifications as any,
      restaurantService as any,
    );

    const events = [];
    for await (const action of service.run()) events.push(action);

    expect(events.map((action) => action.type)).toEqual([
      A.simulationOfferPublished.type,
      A.simulationMatchingCompleted.type,
      A.simulationReservationCreated.type,
      A.simulationNotificationDispatched.type,
      A.simulationNotificationDispatched.type,
      A.simulationPickupConfirmed.type,
      A.simulationImpactUpdated.type,
      A.simulationFinished.type,
    ]);
    expect(listings.create).toHaveBeenCalledWith(
      jasmine.objectContaining({ initialQuantity: 15, priceReduced: 2.5 }),
    );
    expect(reservations.createForUser).toHaveBeenCalledWith(
      listing.id,
      3,
      association,
    );
    expect(
      reservations.changeStatusAs.calls.allArgs().map((args) => args[1]),
    ).toEqual(["confirmed", "completed"]);
    const impact = events.find(
      (action) => action.type === A.simulationImpactUpdated.type,
    ) as ReturnType<typeof A.simulationImpactUpdated>;
    expect(impact.portionsSaved).toBe(3);
    expect(impact.savingsTnd).toBe(7.5);
  });
});
