import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { RouterModule } from "@angular/router";
import { SharedModule } from "../../shared/shared.module";
import { AdminComponent } from "./admin.component";
@NgModule({
  declarations: [AdminComponent],
  imports: [
    CommonModule,
    FormsModule,
    SharedModule,
    RouterModule.forChild([{ path: "", component: AdminComponent }]),
  ],
})
export class AdminModule {}
