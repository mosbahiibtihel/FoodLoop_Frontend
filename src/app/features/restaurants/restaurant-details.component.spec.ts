import { ActivatedRoute, convertToParamMap } from "@angular/router";
import { of, firstValueFrom } from "rxjs";
import { Restaurant, FoodListing } from "../../core/models/foodloop.models";
import { RestaurantService } from "../../core/services/restaurant.service";
import { selectListings } from "../../core/store/foodloop.selectors";
import { RestaurantDetailsComponent } from "./restaurant-details.component";

describe("RestaurantDetailsComponent", () => {
  it("shows only unexpired products that belong to the selected restaurant", async () => {
    const restaurant: Restaurant = {
      id: "shop-1",
      name: "Le Bon Pain",
      category: "Boulangerie",
      city: "Monastir",
      address: "Centre",
      phone: "20123456",
      rating: 4.5,
      reviewCount: 5,
      isActive: true,
      description: "Test",
      imageUrl: "",
    };
    const offer = (
      id: string,
      restaurantId: string,
      expiryDate: string,
      availableQuantity = 2,
    ): FoodListing => ({
      id,
      restaurantId,
      merchantId: "merchant-1",
      merchantName: "Le Bon Pain",
      title: id,
      description: "Produit de test",
      category: "Boulangerie",
      initialQuantity: 2,
      availableQuantity,
      priceOriginal: 5,
      priceReduced: 3,
      expiryDate,
      pickupStartTime: "17:00",
      pickupEndTime: "18:00",
      location: "Monastir",
      status: "available",
      createdAt: new Date().toISOString(),
    });
    const listings = [
      offer(
        "selected-offer",
        restaurant.id,
        new Date(Date.now() + 60_000).toISOString(),
      ),
      offer(
        "other-shop-offer",
        "shop-2",
        new Date(Date.now() + 60_000).toISOString(),
      ),
      offer(
        "expired-offer",
        restaurant.id,
        new Date(Date.now() - 60_000).toISOString(),
      ),
      offer(
        "empty-offer",
        restaurant.id,
        new Date(Date.now() + 60_000).toISOString(),
        0,
      ),
    ];
    const route = {
      paramMap: of(convertToParamMap({ id: restaurant.id })),
    } as unknown as ActivatedRoute;
    const restaurantService = {
      getById: jasmine.createSpy().and.returnValue(of(restaurant)),
    };
    const store = {
      select: jasmine
        .createSpy()
        .and.callFake((selector: unknown) =>
          selector === selectListings ? of(listings) : of(null),
        ),
    };
    const component = new RestaurantDetailsComponent(
      route,
      restaurantService as unknown as RestaurantService,
      store as any,
    );

    const view = await firstValueFrom(component.view$);
    expect(view.restaurant?.id).toBe(restaurant.id);
    expect(view.offers.map((item) => item.id)).toEqual(["selected-offer"]);
    expect(restaurantService.getById).toHaveBeenCalledWith(restaurant.id);
  });
});
