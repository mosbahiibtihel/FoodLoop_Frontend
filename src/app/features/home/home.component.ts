import { Component, inject } from "@angular/core";
import { Store } from "@ngrx/store";
import { selectListings } from "../../core/store/foodloop.selectors";
import { Router } from "@angular/router";
@Component({ selector: "app-home", templateUrl: "./home.component.html" })
export class HomeComponent {
  private store = inject(Store);
  listings$ = this.store.select(selectListings);
}
