import { Injectable } from "@angular/core";
import {
  FoodListing,
  Reservation,
  Restaurant,
  User,
} from "../models/foodloop.models";
import { ImpactBreakdown, ImpactDashboardData } from "../models/impact.models";

export type ImpactMetrics = Omit<ImpactDashboardData, "insights">;

@Injectable({ providedIn: "root" })
export class ImpactAnalyticsService {
  calculate(
    listings: FoodListing[],
    reservations: Reservation[],
    restaurants: Restaurant[],
    users: User[],
    now = new Date(),
  ): ImpactMetrics {
    const listingsById = new Map(
      listings.map((listing) => [listing.id, listing]),
    );
    const restaurantsById = new Map(
      restaurants.map((restaurant) => [restaurant.id, restaurant]),
    );
    const usersById = new Map(users.map((user) => [user.id, user]));
    const completed = reservations.filter(
      (reservation) => reservation.status === "completed",
    );
    const portionsSaved = completed.reduce(
      (sum, reservation) => sum + reservation.quantity,
      0,
    );
    const savingsTnd = this.roundMoney(
      completed.reduce((sum, reservation) => {
        const listing = listingsById.get(reservation.listingId);
        return (
          sum +
          Math.max(
            0,
            (listing?.priceOriginal ?? 0) - (listing?.priceReduced ?? 0),
          ) *
            reservation.quantity
        );
      }, 0),
    );

    const currentMonthStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
    );
    const previousMonthStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1),
    );
    const nextMonthStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1),
    );
    const portionsBetween = (from: Date, to: Date): number =>
      completed
        .filter((reservation) => {
          const requestedAt = new Date(reservation.requestedAt);
          return requestedAt >= from && requestedAt < to;
        })
        .reduce((sum, reservation) => sum + reservation.quantity, 0);
    const currentMonthPortions = portionsBetween(
      currentMonthStart,
      nextMonthStart,
    );
    const previousMonthPortions = portionsBetween(
      previousMonthStart,
      currentMonthStart,
    );
    const monthly: ImpactDashboardData["monthly"] = {
      label: currentMonthStart.toLocaleDateString("fr-FR", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }),
      portions: currentMonthPortions,
      previousLabel: previousMonthStart.toLocaleDateString("fr-FR", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }),
      previousPortions: previousMonthPortions,
      changePercent: previousMonthPortions
        ? Math.round(
            ((currentMonthPortions - previousMonthPortions) /
              previousMonthPortions) *
              100,
          )
        : null,
    };

    const activeMerchantIds = new Set(
      listings
        .filter(
          (listing) =>
            listing.status === "available" &&
            listing.availableQuantity > 0 &&
            new Date(listing.expiryDate) >= now,
        )
        .map((listing) => listing.merchantId),
    );
    const associationIds = new Set(
      users
        .filter((user) => user.role === "association")
        .map((user) => user.id),
    );
    const recentCutoff = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    const activeAssociationIds = new Set(
      completed
        .filter(
          (reservation) =>
            new Date(reservation.requestedAt) >= recentCutoff &&
            associationIds.has(reservation.citizenId),
        )
        .map((reservation) => reservation.citizenId),
    );

    const sumBy = (
      labelFor: (reservation: Reservation) => string,
    ): ImpactBreakdown[] => {
      const totals = new Map<string, number>();
      for (const reservation of completed) {
        const label = labelFor(reservation).trim();
        if (label)
          totals.set(label, (totals.get(label) ?? 0) + reservation.quantity);
      }
      return [...totals.entries()]
        .map(([label, portions]) => ({ label, portions, value: portions }))
        .sort(
          (a, b) =>
            b.portions - a.portions || a.label.localeCompare(b.label, "fr"),
        );
    };
    const cityFor = (reservation: Reservation): string => {
      const listing = listingsById.get(reservation.listingId);
      return (
        (listing?.restaurantId &&
          restaurantsById.get(listing.restaurantId)?.city) ||
        listing?.location.split(",").at(-1)?.trim() ||
        "Ville non renseignée"
      );
    };

    return {
      portionsSaved,
      savingsTnd,
      activeMerchants: activeMerchantIds.size,
      activeAssociations: activeAssociationIds.size,
      completedReservations: completed.length,
      monthly,
      cities: sumBy(cityFor).slice(0, 6),
      categories: sumBy(
        (reservation) =>
          listingsById.get(reservation.listingId)?.category ??
          "Catégorie inconnue",
      ).slice(0, 6),
      merchants: sumBy(
        (reservation) =>
          listingsById.get(reservation.listingId)?.merchantName ??
          usersById.get(reservation.merchantId)?.name ??
          reservation.merchantId,
      ).slice(0, 5),
      updatedAt: now.toISOString(),
    };
  }

  private roundMoney(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }
}
