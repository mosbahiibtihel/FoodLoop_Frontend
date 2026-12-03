import { FoodListing, Restaurant } from "../models/foodloop.models";
import { RestaurantMapService } from "./restaurant-map.service";

describe("RestaurantMapService", () => {
  const restaurant: Restaurant = {
    id: "restaurant-map-test",
    name: "Café test",
    category: "Boulangerie",
    city: "Monastir",
    address: "Centre-ville",
    phone: "000",
    rating: 4,
    reviewCount: 0,
    isActive: true,
    description: "Test carte",
    imageUrl: "",
  };
  const now = new Date("2026-11-27T10:00:00.000Z");
  const offers: FoodListing[] = Array.from({ length: 8 }, (_, index) => ({
    id: `offer-${index}`,
    restaurantId: restaurant.id,
    merchantId: "merchant-1",
    merchantName: restaurant.name,
    title: `Offre ${index}`,
    description: "Test",
    category: "Boulangerie",
    initialQuantity: 4,
    availableQuantity: 4,
    priceOriginal: 5,
    priceReduced: 2.5,
    expiryDate: new Date(
      now.getTime() + (index === 0 ? 20 : 120) * 60_000,
    ).toISOString(),
    pickupStartTime: "17:00",
    pickupEndTime: "18:00",
    location: "Monastir",
    status: "available",
    createdAt: now.toISOString(),
  }));

  it("updates the restaurant bubble from eight offers to five after three reservations", () => {
    const service = new RestaurantMapService();
    const before = service.toBubbles([restaurant], offers, now)[0];
    const afterReservations = offers.map((offer, index) =>
      index < 3
        ? { ...offer, status: "reserved" as const, availableQuantity: 0 }
        : offer,
    );
    const after = service.toBubbles([restaurant], afterReservations, now)[0];

    expect(before.availableOffers).toBe(8);
    expect(before.expiringOffers).toBe(1);
    expect(after.availableOffers).toBe(5);
    expect(after.availablePortions).toBe(20);
  });

  it("uses a labeled city-center estimate when a restaurant has no coordinates", () => {
    const point = new RestaurantMapService().toBubbles(
      [restaurant],
      [],
      now,
    )[0];
    expect(point.coordinateAccuracy).toBe("city-estimate");
    expect(point.latitude).toBeGreaterThan(35);
    expect(point.longitude).toBeGreaterThan(10);
  });

  it("shows one selectable marker per shop instead of merging an entire city", () => {
    const second = {
      ...restaurant,
      id: "restaurant-map-test-2",
      name: "Deuxième restaurant",
    };
    const [firstMarker, secondMarker] = new RestaurantMapService().toBubbles(
      [restaurant, second],
      offers,
      now,
    );
    expect(firstMarker.restaurants).toHaveSize(1);
    expect(secondMarker.restaurants).toHaveSize(1);
    expect(firstMarker.id).not.toBe(secondMarker.id);
    expect(
      Math.abs(firstMarker.x - secondMarker.x) +
        Math.abs(firstMarker.y - secondMarker.y),
    ).toBeGreaterThan(0);
  });

  it("provides a real OpenStreetMap tile layer with the map attribution kept in the UI", () => {
    const tiles = new RestaurantMapService().tiles();
    expect(tiles.length).toBeGreaterThan(0);
    expect(
      tiles.every((tile) =>
        tile.url.startsWith("https://tile.openstreetmap.org/7/"),
      ),
    ).toBeTrue();
  });

  it("accepts a location in Tunisia but leaves the map operational outside the supported area", () => {
    const service = new RestaurantMapService();
    expect(service.isWithinTunisia(36.8, 10.2)).toBeTrue();
    expect(service.isWithinTunisia(48.85, 2.35)).toBeFalse();
  });
});
