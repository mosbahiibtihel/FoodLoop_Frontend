import {
  FoodListing,
  Reservation,
  Restaurant,
  User,
} from "../models/foodloop.models";
import { ImpactAnalyticsService } from "./impact-analytics.service";
import { FoodLoopRescueCopilotService } from "./foodloop-rescue-copilot.service";

describe("ImpactAnalyticsService", () => {
  const now = new Date("2026-11-26T12:00:00.000Z");
  const listing: FoodListing = {
    id: "listing-1",
    restaurantId: "restaurant-1",
    merchantId: "merchant-1",
    merchantName: "Boulangerie du Centre",
    title: "Panier boulangerie",
    description: "Surplus du jour",
    category: "Boulangerie",
    initialQuantity: 15,
    availableQuantity: 12,
    priceOriginal: 5,
    priceReduced: 2.5,
    expiryDate: "2026-11-26T12:30:00.000Z",
    pickupStartTime: "17:30",
    pickupEndTime: "18:30",
    location: "Monastir",
    status: "available",
    createdAt: "2026-11-26T11:00:00.000Z",
  };
  const completed: Reservation = {
    id: "reservation-1",
    listingId: listing.id,
    listingTitle: listing.title,
    merchantId: listing.merchantId,
    citizenId: "association-1",
    citizenName: "Association active",
    quantity: 3,
    status: "completed",
    requestedAt: "2026-11-20T11:00:00.000Z",
  };
  const restaurant: Restaurant = {
    id: "restaurant-1",
    name: "Boulangerie du Centre",
    category: "Boulangerie",
    city: "Monastir",
    address: "Rue du Centre",
    phone: "000",
    rating: 4,
    reviewCount: 1,
    isActive: true,
    description: "Commerce démo",
    imageUrl: "",
  };
  const users: User[] = [
    {
      id: "merchant-1",
      name: "Boulanger",
      email: "merchant@test.local",
      role: "merchant",
    },
    {
      id: "association-1",
      name: "Association active",
      email: "association@test.local",
      role: "association",
    },
  ];

  it("calcule portions, économies, activité et ventilation depuis les réservations terminées", () => {
    const result = new ImpactAnalyticsService().calculate(
      [listing],
      [completed],
      [restaurant],
      users,
      now,
    );

    expect(result.portionsSaved).toBe(3);
    expect(result.savingsTnd).toBe(7.5);
    expect(result.activeMerchants).toBe(1);
    expect(result.activeAssociations).toBe(1);
    expect(result.cities[0]).toEqual({
      label: "Monastir",
      portions: 3,
      value: 3,
    });
    expect(result.monthly.portions).toBe(3);
  });

  it("recommande une notification aux associations actives de la ville pour une offre à moins d’une heure", () => {
    const insights = new FoodLoopRescueCopilotService().analyze(
      [listing],
      [completed],
      [restaurant],
      users,
      now,
    );
    const insight = insights.find((item) => item.id === "expiry-Monastir");

    expect(insight).toBeDefined();
    expect(insight?.severity).toBe("warning");
    expect(insight?.recipientIds).toEqual(["association-1"]);
    expect(insight?.evidence).toContain("Échéance dans moins de 60 minutes");
  });

  it("signale l’absence de comparaison mensuelle au lieu d’inventer une croissance", () => {
    const result = new ImpactAnalyticsService().calculate(
      [listing],
      [completed],
      [restaurant],
      users,
      now,
    );
    expect(result.monthly.previousPortions).toBe(0);
    expect(result.monthly.changePercent).toBeNull();
  });
});
