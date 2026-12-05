import { Component, OnInit } from "@angular/core";
import { Restaurant } from "../../core/models";
import { RestaurantService } from "../../core/services/restaurant.service";

@Component({
  selector: "app-restaurants",
  templateUrl: "./restaurants.component.html",
})
export class RestaurantsComponent implements OnInit {
  readonly pageSize = 9;
  restaurants: Restaurant[] = [];
  loading = true;
  error = "";
  query = "";
  city = "";
  currentPage = 1;

  constructor(private restaurantService: RestaurantService) {}

  ngOnInit(): void {
    this.restaurantService.getAll().subscribe({
      next: (restaurants) => {
        this.restaurants = restaurants;
        this.loading = false;
      },
      error: () => {
        this.error =
          "Impossible de charger les restaurants. Vérifiez que JSON Server est démarré.";
        this.loading = false;
      },
    });
  }

  get cities(): string[] {
    return [
      ...new Set(this.restaurants.map((restaurant) => restaurant.city)),
    ].sort();
  }

  get filteredRestaurants(): Restaurant[] {
    const term = this.query.trim().toLocaleLowerCase("fr");
    return this.restaurants.filter((restaurant) => {
      const matchesTerm =
        !term ||
        `${restaurant.name} ${restaurant.city} ${restaurant.category} ${restaurant.address}`
          .toLocaleLowerCase("fr")
          .includes(term);
      return matchesTerm && (!this.city || restaurant.city === this.city);
    });
  }

  get pagedRestaurants(): Restaurant[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredRestaurants.slice(start, start + this.pageSize);
  }

  get pageCount(): number {
    return Math.max(
      1,
      Math.ceil(this.filteredRestaurants.length / this.pageSize),
    );
  }

  changePage(page: number): void {
    this.currentPage = Math.min(this.pageCount, Math.max(1, page));
  }

  resetPage(): void {
    this.currentPage = 1;
  }

  trackById(_index: number, restaurant: Restaurant): string {
    return restaurant.id;
  }
}
