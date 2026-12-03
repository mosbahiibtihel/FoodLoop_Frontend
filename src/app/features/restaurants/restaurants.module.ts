import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { RouterModule } from "@angular/router";
import { SharedModule } from "../../shared/shared.module";
import { RestaurantsComponent } from "./restaurants.component";
import { RestaurantDetailsComponent } from "./restaurant-details.component";

@NgModule({
  declarations: [RestaurantsComponent, RestaurantDetailsComponent],
  imports: [
    CommonModule,
    FormsModule,
    SharedModule,
    RouterModule.forChild([
      { path: "", pathMatch: "full", component: RestaurantsComponent },
      { path: ":id", component: RestaurantDetailsComponent },
    ]),
  ],
})
export class RestaurantsModule {}
