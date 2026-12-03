import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { RouterModule } from "@angular/router";
import { SharedModule } from "../../shared/shared.module";
import { ListingsComponent } from "./listings.component";
import { ListingDetailsComponent } from "./components/listing-details.component";
import { FoodListingFilterComponent } from "./components/food-listing-filter.component";
import { FoodListingGridComponent } from "./components/food-listing-grid.component";
import { FoodListingCardComponent } from "./components/food-listing-card.component";
import { ListingStatusBadgeComponent } from "./components/listing-status-badge.component";
import { ListingActionsComponent } from "./components/listing-actions.component";
@NgModule({
  declarations: [
    ListingsComponent,
    ListingDetailsComponent,
    FoodListingFilterComponent,
    FoodListingGridComponent,
    FoodListingCardComponent,
    ListingStatusBadgeComponent,
    ListingActionsComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    RouterModule.forChild([
      { path: "", component: ListingsComponent },
      { path: ":id", component: ListingDetailsComponent },
    ]),
  ],
})
export class ListingsModule {}
