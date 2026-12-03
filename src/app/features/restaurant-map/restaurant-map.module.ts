import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";
import { SharedModule } from "../../shared/shared.module";
import { RestaurantMapComponent } from "./restaurant-map.component";

@NgModule({
  declarations: [RestaurantMapComponent],
  imports: [
    CommonModule,
    SharedModule,
    RouterModule.forChild([{ path: "", component: RestaurantMapComponent }]),
  ],
})
export class RestaurantMapModule {}
