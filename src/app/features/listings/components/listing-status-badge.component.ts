import { Component, Input } from "@angular/core";
import { ListingStatus } from "../../../core/models/foodloop.models";
@Component({
  selector: "app-listing-status-badge",
  templateUrl: "./listing-status-badge.component.html",
})
export class ListingStatusBadgeComponent {
  @Input({ required: true }) status: ListingStatus = "available";
}
