import { createReducer, on } from "@ngrx/store";
import * as A from "./foodloop.actions";
import {
  FoodListing,
  ListingStatus,
  Notification,
  Reservation,
  Review,
  User,
  FoodProduct,
} from "../models/foodloop.models";
import { SimulationState } from "../models/impact.models";
export interface FoodLoopState {
  user: User | null;
  listings: FoodListing[];
  reservations: Reservation[];
  notifications: Notification[];
  reviews: Review[];
  products: FoodProduct[];
  productsLoading: boolean;
  apiError: string | null;
  simulation: SimulationState;
}
export const initialState: FoodLoopState = {
  user: null,
  listings: [],
  reservations: [],
  notifications: [],
  reviews: [],
  products: [],
  productsLoading: false,
  apiError: null,
  simulation: { phase: "idle", events: [], portionsSaved: 0, savingsTnd: 0 },
};
const timelineEvent = (
  at: string,
  type: string,
  title: string,
  detail: string,
) => ({ id: `${at}-${type}`, at, type, title, detail });
export const foodLoopReducer = createReducer(
  initialState,
  on(A.login, (s, { user }) => ({ ...s, user })),
  on(A.logout, (s) => ({ ...s, user: null })),
  on(A.setListings, (s, { listings }) => ({ ...s, listings })),
  on(A.setReservations, (s, { reservations }) => ({ ...s, reservations })),
  on(A.setReviews, (s, { reviews }) => ({ ...s, reviews })),
  on(A.setNotifications, (s, { notifications }) => ({ ...s, notifications })),
  on(A.addListing, (s, { listing }) => ({
    ...s,
    listings: [listing, ...s.listings],
  })),
  on(A.updateListing, (s, { listing }) => ({
    ...s,
    listings: s.listings.map((x) => (x.id === listing.id ? listing : x)),
  })),
  on(A.deleteListing, (s, { id }) => ({
    ...s,
    listings: s.listings.filter((x) => x.id !== id),
  })),
  on(A.reserveListing, (s, { reservation }) => ({
    ...s,
    reservations: [reservation, ...s.reservations],
    listings: s.listings.map((l) =>
      l.id === reservation.listingId
        ? {
            ...l,
            availableQuantity: l.availableQuantity - reservation.quantity,
            status: (l.availableQuantity - reservation.quantity === 0
              ? "reserved"
              : "available") as ListingStatus,
          }
        : l,
    ),
    notifications: [
      {
        id: `n-${Date.now()}`,
        userId: reservation.merchantId,
        type: "reservation" as Notification["type"],
        message: `Nouvelle réservation : ${reservation.quantity} × ${reservation.listingTitle}`,
        read: false,
        createdAt: new Date().toISOString(),
      },
      ...s.notifications,
    ],
  })),
  on(A.setReservationStatus, (s, { id, status }) => {
    const current = s.reservations.find((r) => r.id === id);
    const restore =
      current &&
      (status === "rejected" || status === "cancelled") &&
      (current.status === "pending" || current.status === "confirmed");
    return {
      ...s,
      reservations: s.reservations.map((r) =>
        r.id === id ? { ...r, status } : r,
      ),
      listings: restore
        ? s.listings.map((l) =>
            l.id === current.listingId
              ? {
                  ...l,
                  availableQuantity: Math.min(
                    l.initialQuantity,
                    l.availableQuantity + current.quantity,
                  ),
                  status: "available" as ListingStatus,
                }
              : l,
          )
        : s.listings,
    };
  }),
  on(A.addNotification, (s, { notification }) => ({
    ...s,
    notifications: [notification, ...s.notifications],
  })),
  on(A.markNotificationRead, (s, { id }) => ({
    ...s,
    notifications: s.notifications.map((n) =>
      n.id === id ? { ...n, read: true } : n,
    ),
  })),
  on(A.addReview, (s, { review }) => ({
    ...s,
    reviews: [review, ...s.reviews],
  })),
  on(A.searchProducts, (s) => ({
    ...s,
    productsLoading: true,
    apiError: null,
  })),
  on(A.searchProductsSuccess, (s, { products }) => ({
    ...s,
    products,
    productsLoading: false,
  })),
  on(A.searchProductsFailure, (s, { error }) => ({
    ...s,
    productsLoading: false,
    apiError: error,
  })),
  on(A.simulationStarted, (s, { at }) => ({
    ...s,
    simulation: {
      phase: "running" as const,
      events: [
        timelineEvent(
          at,
          "SimulationStarted",
          "Simulation démarrée",
          "Scénario : sauver un surplus avant expiration.",
        ),
      ],
      portionsSaved: 0,
      savingsTnd: 0,
    },
  })),
  on(A.simulationOfferPublished, (s, { offer, at }) => ({
    ...s,
    simulation: {
      ...s.simulation,
      offerId: offer.id,
      events: [
        ...s.simulation.events,
        timelineEvent(
          at,
          "OfferPublished",
          "Offre publiée",
          `${offer.initialQuantity} portions de ${offer.title} à ${offer.location}.`,
        ),
      ],
    },
  })),
  on(A.simulationMatchingCompleted, (s, { match, at }) => ({
    ...s,
    simulation: {
      ...s.simulation,
      match,
      events: [
        ...s.simulation.events,
        timelineEvent(
          at,
          "MatchingCompleted",
          "Association sélectionnée",
          `${match.associationName} · ${match.reason}`,
        ),
      ],
    },
  })),
  on(A.simulationReservationCreated, (s, { reservation, at }) => ({
    ...s,
    simulation: {
      ...s.simulation,
      reservationId: reservation.id,
      events: [
        ...s.simulation.events,
        timelineEvent(
          at,
          "ReservationCreated",
          "Réservation créée",
          `${reservation.quantity} portions réservées; le stock a été décrémenté par le service métier.`,
        ),
      ],
    },
  })),
  on(A.simulationNotificationDispatched, (s, { notification, at }) => ({
    ...s,
    simulation: {
      ...s.simulation,
      events: [
        ...s.simulation.events,
        timelineEvent(
          at,
          "NotificationDispatched",
          "Notification envoyée",
          notification.message,
        ),
      ],
    },
  })),
  on(A.simulationPickupConfirmed, (s, { reservationId, at }) => ({
    ...s,
    simulation: {
      ...s.simulation,
      reservationId,
      events: [
        ...s.simulation.events,
        timelineEvent(
          at,
          "PickupConfirmed",
          "Collecte confirmée",
          "La réservation est passée au statut terminé.",
        ),
      ],
    },
  })),
  on(A.simulationImpactUpdated, (s, { portionsSaved, savingsTnd, at }) => ({
    ...s,
    simulation: {
      ...s.simulation,
      portionsSaved,
      savingsTnd,
      events: [
        ...s.simulation.events,
        timelineEvent(
          at,
          "ImpactUpdated",
          "Impact recalculé",
          `${portionsSaved} portions sauvées · ${savingsTnd.toFixed(2)} DT économisés.`,
        ),
      ],
    },
  })),
  on(A.simulationFinished, (s, { at }) => ({
    ...s,
    simulation: {
      ...s.simulation,
      phase: "completed" as const,
      events: [
        ...s.simulation.events,
        timelineEvent(
          at,
          "SimulationFinished",
          "Scénario terminé",
          "Les données sont enregistrées et alimentent le dashboard.",
        ),
      ],
    },
  })),
  on(A.simulationFailed, (s, { error, at }) => ({
    ...s,
    simulation: {
      ...s.simulation,
      phase: "failed" as const,
      error,
      events: [
        ...s.simulation.events,
        timelineEvent(at, "SimulationFailed", "Simulation interrompue", error),
      ],
    },
  })),
);
