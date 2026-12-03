import { Component, computed, signal } from "@angular/core";
import { Store } from "@ngrx/store";
import { Router } from "@angular/router";
import { AuthService } from "./core/services/auth.service";
import { selectUser, selectUnreadCount } from "./core/store/foodloop.selectors";
import { Observable } from "rxjs";
import { User } from "./core/models/foodloop.models";
import { toSignal } from "@angular/core/rxjs-interop";
import { FoodListingService } from "./core/services/food-listing.service";
import { ReservationService } from "./core/services/reservation.service";
import { ReviewService } from "./core/services/review.service";
import { NotificationService } from "./core/services/notification.service";
@Component({ selector: "app-root", templateUrl: "./app.component.html" })
export class AppComponent {
  menuOpen = signal(false);
  private userSignal = toSignal(this.store.select(selectUser), {
    initialValue: null,
  });
  user = computed(() => this.userSignal());
  unread = toSignal(this.store.select(selectUnreadCount), { initialValue: 0 });
  constructor(
    private store: Store,
    private auth: AuthService,
    private router: Router,
    listings: FoodListingService,
    reservations: ReservationService,
    reviews: ReviewService,
    notifications: NotificationService,
  ) {
    Promise.all([
      listings.loadAll(),
      reservations.loadAll(),
      reviews.loadAll(),
      notifications.loadAll(),
    ]).catch((error) =>
      console.error("Impossible de charger les données JSON Server", error),
    );
  }
  isAdmin(): boolean {
    return this.user()?.role === "admin";
  }
  toggleMenu(): void {
    this.menuOpen.update((value) => !value);
  }
  logout() {
    this.auth.signOut();
    this.router.navigate(["/"]);
  }
}
