import { createAction, props } from "@ngrx/store";
import {
  FoodListing,
  Notification,
  Reservation,
  User,
  Review,
  FoodProduct,
} from "../models/foodloop.models";
import { DonationMatch } from "../models/impact.models";
export const login = createAction("[Auth] Login", props<{ user: User }>());
export const logout = createAction("[Auth] Logout");
export const addListing = createAction(
  "[Listings] Add",
  props<{ listing: FoodListing }>(),
);
export const updateListing = createAction(
  "[Listings] Update",
  props<{ listing: FoodListing }>(),
);
export const deleteListing = createAction(
  "[Listings] Delete",
  props<{ id: string }>(),
);
export const reserveListing = createAction(
  "[Reservations] Create",
  props<{ reservation: Reservation }>(),
);
export const setReservationStatus = createAction(
  "[Reservations] Set status",
  props<{ id: string; status: Reservation["status"] }>(),
);
export const addNotification = createAction(
  "[Notifications] Add",
  props<{ notification: Notification }>(),
);
export const markNotificationRead = createAction(
  "[Notifications] Read",
  props<{ id: string }>(),
);
export const addReview = createAction(
  "[Reviews] Add",
  props<{ review: Review }>(),
);
export const searchProducts = createAction(
  "[Open Food Facts] Search",
  props<{ query: string }>(),
);
export const searchProductsSuccess = createAction(
  "[Open Food Facts] Search success",
  props<{ products: FoodProduct[] }>(),
);
export const searchProductsFailure = createAction(
  "[Open Food Facts] Search failure",
  props<{ error: string }>(),
);
export const setListings = createAction(
  "[API] Set listings",
  props<{ listings: FoodListing[] }>(),
);
export const setReservations = createAction(
  "[API] Set reservations",
  props<{ reservations: Reservation[] }>(),
);
export const setReviews = createAction(
  "[API] Set reviews",
  props<{ reviews: Review[] }>(),
);
export const setNotifications = createAction(
  "[API] Set notifications",
  props<{ notifications: Notification[] }>(),
);
export const simulationStarted = createAction(
  "[Simulation] Started",
  props<{ at: string }>(),
);
export const simulationOfferPublished = createAction(
  "[Simulation] Offer Published",
  props<{ offer: FoodListing; at: string }>(),
);
export const simulationMatchingCompleted = createAction(
  "[Simulation] Matching Completed",
  props<{ match: DonationMatch; at: string }>(),
);
export const simulationReservationCreated = createAction(
  "[Simulation] Reservation Created",
  props<{ reservation: Reservation; at: string }>(),
);
export const simulationNotificationDispatched = createAction(
  "[Simulation] Notification Dispatched",
  props<{ notification: Notification; at: string }>(),
);
export const simulationPickupConfirmed = createAction(
  "[Simulation] Pickup Confirmed",
  props<{ reservationId: string; at: string }>(),
);
export const simulationImpactUpdated = createAction(
  "[Simulation] Impact Updated",
  props<{ portionsSaved: number; savingsTnd: number; at: string }>(),
);
export const simulationFinished = createAction(
  "[Simulation] Finished",
  props<{ at: string }>(),
);
export const simulationFailed = createAction(
  "[Simulation] Failed",
  props<{ error: string; at: string }>(),
);
