import { Component, EventEmitter, Input, Output } from "@angular/core";
@Component({
  selector: "app-food-listing-filter",
  templateUrl: "./food-listing-filter.component.html",
})
export class FoodListingFilterComponent {
  @Input() categories: string[] = [];
  query = "";
  category = "";
  @Output() changed = new EventEmitter<{ query: string; category: string }>();
  emitChange(): void {
    this.changed.emit({ query: this.query, category: this.category });
  }
}
