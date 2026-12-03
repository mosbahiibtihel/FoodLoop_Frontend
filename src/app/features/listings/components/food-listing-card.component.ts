import { Component, EventEmitter, Input, Output } from "@angular/core";
import { FoodListing } from "../../../core/models/foodloop.models";
@Component({
  selector: "app-food-listing-card",
  templateUrl: "./food-listing-card.component.html",
})
export class FoodListingCardComponent {
  @Input({ required: true }) listing!: FoodListing;
  @Input() canManage = false;
  @Output() reserve = new EventEmitter<FoodListing>();
  @Output() details = new EventEmitter<FoodListing>();
  @Output() edit = new EventEmitter<FoodListing>();
  @Output() remove = new EventEmitter<FoodListing>();
}
