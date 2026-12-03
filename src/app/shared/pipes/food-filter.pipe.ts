import { Pipe, PipeTransform } from "@angular/core";
import { FoodListing } from "../../core/models/foodloop.models";
@Pipe({ name: "foodFilter", pure: true })
export class FoodFilterPipe implements PipeTransform {
  transform(
    listings: FoodListing[] | null,
    query = "",
    category = "",
  ): FoodListing[] {
    const q = query.trim().toLocaleLowerCase();
    return (listings ?? []).filter((item) => {
      const matchesText =
        !q ||
        `${item.title} ${item.description} ${item.merchantName} ${item.location}`
          .toLocaleLowerCase()
          .includes(q);
      const matchesCategory = !category || item.category === category;
      const notExpired = new Date(item.expiryDate).getTime() >= Date.now();
      return (
        matchesText &&
        matchesCategory &&
        notExpired &&
        item.availableQuantity > 0
      );
    });
  }
}
