import { Component, EventEmitter, Input, Output } from "@angular/core";
import { FoodListing } from "../../../core/models";
@Component({
  selector: "app-food-listing-grid",
  templateUrl: "./food-listing-grid.component.html",
})
export class FoodListingGridComponent {
  @Input() listings: FoodListing[] = [];
  @Input() canManage = false;
  @Input() userId: string | null = null;
  @Output() reserve = new EventEmitter<FoodListing>();
  @Output() details = new EventEmitter<FoodListing>();
  @Output() edit = new EventEmitter<FoodListing>();
  @Output() remove = new EventEmitter<FoodListing>();
}
