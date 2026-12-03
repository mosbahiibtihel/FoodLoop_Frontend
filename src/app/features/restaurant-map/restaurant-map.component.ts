import { Component, computed, inject, signal } from "@angular/core";
import { combineLatest, of, timer } from "rxjs";
import { catchError, map, shareReplay } from "rxjs/operators";
import { toSignal } from "@angular/core/rxjs-interop";
import { FoodListing } from "../../core/models/foodloop.models";
import { FoodListingService } from "../../core/services/food-listing.service";
import { RestaurantService } from "../../core/services/restaurant.service";
import { RestaurantMapService } from "../../core/services/restaurant-map.service";
import {
  RestaurantMapBubble,
  UserMapPosition,
} from "../../core/models/restaurant-map.models";

@Component({
  selector: "app-restaurant-map",
  templateUrl: "./restaurant-map.component.html",
})
export class RestaurantMapComponent {
  private readonly restaurantsService = inject(RestaurantService);
  private readonly listingsService = inject(FoodListingService);
  private readonly mapService = inject(RestaurantMapService);
  private readonly restaurantsResponse$ = this.restaurantsService.getAll().pipe(
    map((restaurants) => ({ restaurants, error: false })),
    catchError(() => of({ restaurants: [], error: true })),
    shareReplay({ bufferSize: 1, refCount: true }),
  );
  private readonly mapData$ = combineLatest([
    this.restaurantsResponse$,
    this.listingsService.listings$,
    timer(0, 30_000),
  ]).pipe(
    map(([response, listings]) => ({
      bubbles: this.mapService.toBubbles(response.restaurants, listings),
      error: response.error,
      listings,
    })),
  );
  readonly snapshot = toSignal(this.mapData$, {
    initialValue: {
      bubbles: [] as RestaurantMapBubble[],
      error: false,
      listings: [] as FoodListing[],
    },
  });
  readonly selectedId = signal<string | null>(null);
  readonly cityFilter = signal("");
  readonly searchTerm = signal("");
  readonly onlyWithSurplus = signal(true);
  readonly userPosition = signal<UserMapPosition | null>(null);
  readonly geolocationMessage = signal("");
  readonly mapTiles = this.mapService.tiles();
  readonly mapWidth = this.mapService.mapSize().width;
  readonly mapHeight = this.mapService.mapSize().height;
  mapLoaded = false;
  readonly cities = computed(() =>
    [...new Set(this.snapshot().bubbles.map((bubble) => bubble.city))].sort(
      (a, b) => a.localeCompare(b, "fr"),
    ),
  );
  readonly visibleBubbles = computed(() => {
    const city = this.cityFilter();
    const term = this.searchTerm().trim().toLocaleLowerCase("fr");
    return this.snapshot().bubbles.filter((bubble) => {
      const restaurant = bubble.restaurants[0];
      return (
        (!city || bubble.city === city) &&
        (!this.onlyWithSurplus() || bubble.availableOffers > 0) &&
        (!term ||
          `${bubble.city} ${restaurant.name} ${restaurant.category} ${this.offersFor(
            restaurant.id,
          )
            .map((offer) => offer.title)
            .join(" ")}`
            .toLocaleLowerCase("fr")
            .includes(term))
      );
    });
  });
  readonly selectedBubble = computed(
    () =>
      this.visibleBubbles().find((bubble) => bubble.id === this.selectedId()) ??
      null,
  );
  readonly visibleOfferCount = computed(() =>
    this.visibleBubbles().reduce(
      (sum, bubble) => sum + bubble.availableOffers,
      0,
    ),
  );
  readonly visibleRestaurantCount = computed(
    () => this.visibleBubbles().length,
  );

  setSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }
  setCity(event: Event): void {
    this.cityFilter.set((event.target as HTMLSelectElement).value);
  }
  toggleSurplus(event: Event): void {
    this.onlyWithSurplus.set((event.target as HTMLInputElement).checked);
  }
  selectRestaurant(id: string): void {
    this.selectedId.set(id);
  }
  bubbleRadius(bubble: RestaurantMapBubble): number {
    return 11 + Math.min(8, Math.round(Math.sqrt(bubble.availableOffers)));
  }
  bubbleColor(bubble: RestaurantMapBubble): string {
    return bubble.expiringOffers
      ? "#c65b48"
      : bubble.availableOffers
        ? "#3f7d64"
        : "#94a3b8";
  }
  offersFor(restaurantId: string): FoodListing[] {
    return this.snapshot().listings.filter(
      (listing) =>
        listing.restaurantId === restaurantId &&
        listing.status === "available" &&
        listing.availableQuantity > 0 &&
        new Date(listing.expiryDate).getTime() >= Date.now(),
    );
  }
  isUrgent(offer: FoodListing): boolean {
    return new Date(offer.expiryDate).getTime() - Date.now() <= 60 * 60_000;
  }

  locateMe(): void {
    if (!navigator.geolocation) {
      this.geolocationMessage.set(
        "La géolocalisation n’est pas prise en charge; la liste reste disponible.",
      );
      return;
    }
    this.geolocationMessage.set("Demande de position en cours…");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        if (!this.mapService.isWithinTunisia(latitude, longitude)) {
          this.userPosition.set(null);
          this.geolocationMessage.set(
            "Votre position est hors de la zone couverte.",
          );
          return;
        }
        this.userPosition.set({
          latitude,
          longitude,
          ...this.mapService.project(latitude, longitude),
        });
        this.geolocationMessage.set(
          "Votre position GPS reste locale au navigateur et n’est pas envoyée à JSON Server.",
        );
      },
      (error) =>
        this.geolocationMessage.set(
          error.code === error.PERMISSION_DENIED
            ? "Accès GPS refusé; la carte reste disponible."
            : "Position GPS indisponible; la carte reste disponible.",
        ),
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 30_000 },
    );
  }
}
