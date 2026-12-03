import { Injectable } from "@angular/core";
import {
  FoodListing,
  Reservation,
  Restaurant,
  User,
} from "../models/foodloop.models";
import { ImpactInsight } from "../models/impact.models";

/** Explainable operational recommendations derived from FoodLoop's live data. */
@Injectable({ providedIn: "root" })
export class FoodLoopRescueCopilotService {
  analyze(
    listings: FoodListing[],
    reservations: Reservation[],
    restaurants: Restaurant[],
    users: User[],
    now = new Date(),
  ): ImpactInsight[] {
    const restaurantsById = new Map(
      restaurants.map((restaurant) => [restaurant.id, restaurant]),
    );
    const usersById = new Map(users.map((user) => [user.id, user]));
    const listingsById = new Map(
      listings.map((listing) => [listing.id, listing]),
    );
    const cityFor = (listing: FoodListing): string =>
      (listing.restaurantId &&
        restaurantsById.get(listing.restaurantId)?.city) ||
      listing.location.split(",").at(-1)?.trim() ||
      "Ville non renseignée";

    const activeAssociationsByCity = new Map<string, Set<string>>();
    const recentCutoff = new Date(now.getTime() - 90 * 24 * 60 * 60_000);
    for (const reservation of reservations.filter(
      (item) =>
        item.status === "completed" &&
        new Date(item.requestedAt) >= recentCutoff,
    )) {
      const association = usersById.get(reservation.citizenId);
      const listing = listingsById.get(reservation.listingId);
      if (association?.role !== "association" || !listing) continue;
      const city = cityFor(listing);
      const ids = activeAssociationsByCity.get(city) ?? new Set<string>();
      ids.add(association.id);
      activeAssociationsByCity.set(city, ids);
    }

    const insights: ImpactInsight[] = [];
    const imminentOffersByCity = new Map<string, FoodListing[]>();
    for (const listing of listings) {
      const minutesUntilExpiry =
        (new Date(listing.expiryDate).getTime() - now.getTime()) / 60_000;
      if (
        listing.status !== "available" ||
        listing.availableQuantity <= 0 ||
        minutesUntilExpiry < 0 ||
        minutesUntilExpiry > 60
      )
        continue;
      const city = cityFor(listing);
      const offers = imminentOffersByCity.get(city) ?? [];
      offers.push(listing);
      imminentOffersByCity.set(city, offers);
    }

    for (const [city, offers] of imminentOffersByCity) {
      const recipientIds = [...(activeAssociationsByCity.get(city) ?? [])];
      const portions = offers.reduce(
        (total, offer) => total + offer.availableQuantity,
        0,
      );
      insights.push({
        id: `expiry-${city}`,
        title: `${offers.length} offre(s) à récupérer rapidement à ${city}`,
        description:
          "Des annonces encore disponibles approchent de leur heure limite.",
        evidence: [
          `${portions} portions disponibles`,
          "Échéance dans moins de 60 minutes",
          `${recipientIds.length} association(s) avec une collecte terminée dans cette ville`,
        ],
        recommendation: recipientIds.length
          ? "Envoyer une notification prioritaire aux associations actives de cette ville."
          : "Contacter les associations inscrites et ajuster le prix avant l’échéance.",
        severity: offers.some(
          (offer) =>
            new Date(offer.expiryDate).getTime() - now.getTime() < 15 * 60_000,
        )
          ? "critical"
          : "warning",
        city,
        recipientIds,
      });
    }

    const expiredPortionsByCategory = new Map<string, number>();
    for (const listing of listings) {
      if (listing.availableQuantity < 1 || new Date(listing.expiryDate) >= now)
        continue;
      expiredPortionsByCategory.set(
        listing.category,
        (expiredPortionsByCategory.get(listing.category) ?? 0) +
          listing.availableQuantity,
      );
    }
    const highestExpiredCategory = [
      ...expiredPortionsByCategory.entries(),
    ].sort((a, b) => b[1] - a[1])[0];
    if (highestExpiredCategory) {
      const [category, portions] = highestExpiredCategory;
      insights.push({
        id: `expired-${category}`,
        title: `${portions} portion(s) expirée(s) en ${category}`,
        description:
          "Des annonces de cette catégorie ont atteint leur échéance avec du stock restant.",
        evidence: [
          `Catégorie : ${category}`,
          `${portions} portions invendues après expiration`,
        ],
        recommendation:
          "Publier plus tôt et tester une réduction progressive à l’approche de l’échéance.",
        severity: "warning",
        recipientIds: [],
      });
    }

    const expiredByMerchant = new Map<
      string,
      { name: string; offers: number; portions: number }
    >();
    for (const listing of listings) {
      if (listing.availableQuantity < 1 || new Date(listing.expiryDate) >= now)
        continue;
      const existing = expiredByMerchant.get(listing.merchantId) ?? {
        name: listing.merchantName,
        offers: 0,
        portions: 0,
      };
      existing.offers += 1;
      existing.portions += listing.availableQuantity;
      expiredByMerchant.set(listing.merchantId, existing);
    }
    const frequentExpiry = [...expiredByMerchant.entries()]
      .filter(([, result]) => result.offers >= 2)
      .sort((a, b) => b[1].offers - a[1].offers)[0];
    if (frequentExpiry) {
      const [merchantId, result] = frequentExpiry;
      insights.push({
        id: `merchant-expiry-${merchantId}`,
        title: `${result.offers} offres expirées avec du stock chez ${result.name}`,
        description:
          "Ce commerçant a plusieurs annonces arrivées à échéance sans récupération complète.",
        evidence: [
          `${result.offers} annonces concernées`,
          `${result.portions} portions restées disponibles`,
        ],
        recommendation:
          "Publier plus tôt ou déclencher une baisse de prix progressive pour les prochaines offres.",
        severity: "warning",
        recipientIds:
          usersById.get(merchantId)?.role === "merchant" ? [merchantId] : [],
      });
    }

    const availableByCity = new Map<string, number>();
    const openDemandByCity = new Map<string, number>();
    for (const listing of listings.filter(
      (item) => item.availableQuantity > 0 && new Date(item.expiryDate) >= now,
    )) {
      const city = cityFor(listing);
      availableByCity.set(
        city,
        (availableByCity.get(city) ?? 0) + listing.availableQuantity,
      );
    }
    for (const reservation of reservations.filter(
      (item) => item.status === "pending" || item.status === "confirmed",
    )) {
      const listing = listingsById.get(reservation.listingId);
      if (!listing) continue;
      const city = cityFor(listing);
      openDemandByCity.set(
        city,
        (openDemandByCity.get(city) ?? 0) + reservation.quantity,
      );
    }
    const demandGap = [...openDemandByCity.entries()]
      .filter(([city, portions]) => portions > (availableByCity.get(city) ?? 0))
      .sort((a, b) => b[1] - a[1])[0];
    if (demandGap) {
      const [city, requestedPortions] = demandGap;
      const merchantIds = [
        ...new Set(
          listings
            .filter(
              (listing) =>
                cityFor(listing) === city &&
                usersById.get(listing.merchantId)?.role === "merchant",
            )
            .map((listing) => listing.merchantId),
        ),
      ];
      insights.push({
        id: `demand-${city}`,
        title: `La demande dépasse le stock disponible à ${city}`,
        description:
          "Les réservations ouvertes représentent plus de portions que les offres encore disponibles.",
        evidence: [
          `${requestedPortions} portions demandées`,
          `${availableByCity.get(city) ?? 0} portions disponibles`,
        ],
        recommendation:
          "Inviter les commerçants de la ville à publier de nouveaux surplus.",
        severity: "info",
        city,
        recipientIds: merchantIds,
      });
    }

    return insights.slice(0, 6);
  }
}
