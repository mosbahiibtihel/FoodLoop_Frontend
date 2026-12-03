import { Component } from "@angular/core";
import { Store } from "@ngrx/store";
import { selectUser } from "../../core/store/foodloop.selectors";
@Component({ selector: "app-profile", templateUrl: "./profile.component.html" })
export class ProfileComponent {
  user$ = this.store.select(selectUser);
  constructor(private store: Store) {}
}
