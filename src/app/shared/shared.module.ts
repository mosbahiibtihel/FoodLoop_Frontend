import { MatTooltipModule } from "@angular/material/tooltip";
import { NgxMaskDirective } from "ngx-mask";
import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { HighlightExpiryDirective } from "./directives/highlight-expiry.directive";
import { RoleVisibleDirective } from "./directives/role-visible.directive";
import { FoodStatusPipe } from "./pipes/food-status.pipe";
import { FoodFilterPipe } from "./pipes/food-filter.pipe";
import { CardComponent } from "./components/card.component";
@NgModule({
  declarations: [
    HighlightExpiryDirective,
    RoleVisibleDirective,
    FoodStatusPipe,
    FoodFilterPipe,
    CardComponent,
  ],
  imports: [CommonModule, MatTooltipModule, NgxMaskDirective],
  exports: [
    HighlightExpiryDirective,
    RoleVisibleDirective,
    FoodStatusPipe,
    FoodFilterPipe,
    CardComponent,
    CommonModule,
    MatTooltipModule,
    NgxMaskDirective,
  ],
})
export class SharedModule {}
