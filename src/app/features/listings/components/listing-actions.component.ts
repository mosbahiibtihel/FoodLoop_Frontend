import { Component, EventEmitter, Input, Output } from "@angular/core";
import { FoodListing } from "../../../core/models/foodloop.models";
@Component({
  selector: "app-listing-actions",
  templateUrl: "./listing-actions.component.html",
})
export class ListingActionsComponent {
  @Input({ required: true }) listing!: FoodListing;
  @Input() canManage = false;
  @Output() reserve = new EventEmitter<FoodListing>();
  @Output() details = new EventEmitter<FoodListing>();
  @Output() edit = new EventEmitter<FoodListing>();
  @Output() remove = new EventEmitter<FoodListing>();
  get expired(): boolean {
    return new Date(this.listing.expiryDate).getTime() < Date.now();
  }
}
