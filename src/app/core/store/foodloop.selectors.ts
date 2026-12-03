import { createFeatureSelector, createSelector } from "@ngrx/store";
import { FoodLoopState } from "./foodloop.reducer";
export const selectFoodLoop = createFeatureSelector<FoodLoopState>("foodloop");
export const selectUser = createSelector(selectFoodLoop, (s) => s.user);
export const selectListings = createSelector(selectFoodLoop, (s) => s.listings);
export const selectReservations = createSelector(
  selectFoodLoop,
  (s) => s.reservations,
);
export const selectNotifications = createSelector(
  selectFoodLoop,
  (s) => s.notifications,
);
export const selectReviews = createSelector(selectFoodLoop, (s) => s.reviews);
export const selectProducts = createSelector(selectFoodLoop, (s) => s.products);
export const selectProductsLoading = createSelector(
  selectFoodLoop,
  (s) => s.productsLoading,
);
export const selectUnreadCount = createSelector(
  selectNotifications,
  (ns) => ns.filter((n) => !n.read).length,
);
export const selectSimulation = createSelector(
  selectFoodLoop,
  (s) => s.simulation,
);
