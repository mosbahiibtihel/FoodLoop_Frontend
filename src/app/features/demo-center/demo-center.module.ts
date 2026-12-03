import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";
import { SharedModule } from "../../shared/shared.module";
import { DemoCenterComponent } from "./demo-center.component";

@NgModule({
  declarations: [DemoCenterComponent],
  imports: [
    CommonModule,
    SharedModule,
    RouterModule.forChild([{ path: "", component: DemoCenterComponent }]),
  ],
})
export class DemoCenterModule {}
