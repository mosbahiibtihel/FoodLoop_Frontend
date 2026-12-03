import { Component } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { Store } from "@ngrx/store";
import { combineLatest, of } from "rxjs";
import { catchError, map, switchMap } from "rxjs/operators";
import { FoodListing, Restaurant } from "../../core/models/foodloop.models";
import { RestaurantService } from "../../core/services/restaurant.service";
import { selectListings } from "../../core/store/foodloop.selectors";

interface RestaurantDetailsView {
  restaurant: Restaurant | null;
  offers: FoodListing[];
}

@Component({
  selector: "app-restaurant-details",
  templateUrl: "./restaurant-details.component.html",
})
export class RestaurantDetailsComponent {
  readonly view$ = this.route.paramMap.pipe(
    switchMap((params) =>
      combineLatest([
        this.restaurants
          .getById(params.get("id") ?? "")
          .pipe(catchError(() => of(null))),
        this.store.select(selectListings),
      ]),
    ),
    map(
      ([restaurant, listings]): RestaurantDetailsView => ({
        restaurant,
        offers: restaurant
          ? listings
              .filter(
                (item) =>
                  item.restaurantId === restaurant.id &&
                  item.status === "available" &&
                  item.availableQuantity > 0 &&
                  new Date(item.expiryDate).getTime() > Date.now(),
              )
              .sort(
                (a, b) =>
                  new Date(a.expiryDate).getTime() -
                  new Date(b.expiryDate).getTime(),
              )
          : [],
      }),
    ),
  );

  constructor(
    private route: ActivatedRoute,
    private restaurants: RestaurantService,
    private store: Store,
  ) {}
}
