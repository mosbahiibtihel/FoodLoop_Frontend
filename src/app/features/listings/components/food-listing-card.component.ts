import { Component, EventEmitter, Input, Output } from "@angular/core";
import { FoodListing } from "../../../core/models";
import { FavoriteService } from "../../../core/services/favorite.service";
import { Router } from "@angular/router";
@Component({
  selector: "app-food-listing-card",
  templateUrl: "./food-listing-card.component.html",
})
export class FoodListingCardComponent {
  @Input({ required: true }) listing!: FoodListing;
  @Input() canManage = false;
  @Input() userId: string | null = null;
  @Output() reserve = new EventEmitter<FoodListing>();
  @Output() details = new EventEmitter<FoodListing>();
  @Output() edit = new EventEmitter<FoodListing>();
  @Output() remove = new EventEmitter<FoodListing>();

  constructor(
    readonly favorites: FavoriteService,
    private router: Router,
  ) {}

  toggleFavorite(): void {
    if (!this.userId) {
      void this.router.navigate(["/login"], {
        queryParams: { returnUrl: "/listings" },
      });
      return;
    }
    this.favorites.toggle(this.userId, this.listing.id);
  }
}
