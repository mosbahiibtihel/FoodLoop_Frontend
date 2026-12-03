import { FoodListing, Reservation } from "../models/foodloop.models";
import { foodLoopReducer, initialState } from "./foodloop.reducer";
import * as A from "./foodloop.actions";

describe("foodLoopReducer", () => {
  const listing: FoodListing = {
    id: "listing-test",
    merchantId: "merchant-test",
    merchantName: "Commerce test",
    title: "Panier test",
    description: "Description du panier test",
    category: "Boulangerie",
    initialQuantity: 8,
    availableQuantity: 8,
    priceOriginal: 5,
    priceReduced: 2.5,
    expiryDate: "2026-12-01T12:00:00.000Z",
    pickupStartTime: "17:00",
    pickupEndTime: "18:00",
    location: "Monastir",
    status: "available",
    createdAt: "2026-11-26T10:00:00.000Z",
  };

  it("starts empty until JSON Server data is loaded", () => {
    const state = foodLoopReducer(undefined, { type: "@@init" });
    expect(state.listings).toEqual([]);
    expect(state.simulation.phase).toBe("idle");
  });

  it("loads API listings and inserts a newly published listing", () => {
    const loaded = foodLoopReducer(
      initialState,
      A.setListings({ listings: [listing] }),
    );
    const created = foodLoopReducer(
      loaded,
      A.addListing({ listing: { ...listing, id: "listing-new" } }),
    );
    expect(created.listings.map((item) => item.id)).toEqual([
      "listing-new",
      "listing-test",
    ]);
  });

  it("reduces available quantity after a reservation", () => {
    const state = { ...initialState, listings: [listing] };
    const reservation: Reservation = {
      id: "reservation-test",
      listingId: listing.id,
      listingTitle: listing.title,
      merchantId: listing.merchantId,
      citizenId: "citizen-test",
      citizenName: "Citoyen test",
      quantity: 2,
      status: "pending",
      requestedAt: new Date().toISOString(),
    };
    const result = foodLoopReducer(state, A.reserveListing({ reservation }));
    expect(result.reservations[0]).toEqual(reservation);
    expect(result.listings[0].availableQuantity).toBe(6);
  });

  it("restores stock when a pending reservation is rejected", () => {
    const state = { ...initialState, listings: [listing] };
    const reservation: Reservation = {
      id: "reservation-test",
      listingId: listing.id,
      listingTitle: listing.title,
      merchantId: listing.merchantId,
      citizenId: "citizen-test",
      citizenName: "Citoyen test",
      quantity: 2,
      status: "pending",
      requestedAt: new Date().toISOString(),
    };
    const reserved = foodLoopReducer(state, A.reserveListing({ reservation }));
    const rejected = foodLoopReducer(
      reserved,
      A.setReservationStatus({ id: reservation.id, status: "rejected" }),
    );
    expect(rejected.listings[0].availableQuantity).toBe(8);
  });

  it("marks a notification as read", () => {
    const notification = {
      id: "notification-test",
      userId: "user-test",
      type: "admin" as const,
      message: "Alerte",
      read: false,
      createdAt: new Date().toISOString(),
    };
    const state = foodLoopReducer(
      { ...initialState, notifications: [notification] },
      A.markNotificationRead({ id: notification.id }),
    );
    expect(state.notifications[0].read).toBeTrue();
  });

  it("records the live simulation timeline through completion", () => {
    const started = foodLoopReducer(
      initialState,
      A.simulationStarted({ at: "2026-11-26T12:00:00.000Z" }),
    );
    const published = foodLoopReducer(
      started,
      A.simulationOfferPublished({
        offer: listing,
        at: "2026-11-26T12:00:01.000Z",
      }),
    );
    const finished = foodLoopReducer(
      published,
      A.simulationFinished({ at: "2026-11-26T12:00:02.000Z" }),
    );
    expect(finished.simulation.phase).toBe("completed");
    expect(finished.simulation.offerId).toBe(listing.id);
    expect(finished.simulation.events.map((event) => event.type)).toEqual([
      "SimulationStarted",
      "OfferPublished",
      "SimulationFinished",
    ]);
  });
});
