import { FoodFilterPipe } from "./food-filter.pipe";
import { FoodListing } from "../../core/models/foodloop.models";
describe("FoodFilterPipe", () => {
  const pipe = new FoodFilterPipe();
  const base: FoodListing = {
    id: "1",
    merchantId: "m1",
    merchantName: "Boulangerie Test",
    title: "Pain complet",
    description: "Pain frais",
    category: "Boulangerie",
    initialQuantity: 5,
    availableQuantity: 5,
    priceOriginal: 4,
    priceReduced: 2,
    expiryDate: new Date(Date.now() + 86400000).toISOString(),
    pickupStartTime: "16:00",
    pickupEndTime: "18:00",
    location: "Tunis",
    status: "available",
    createdAt: new Date().toISOString(),
  };
  it("filters by text and category", () => {
    expect(pipe.transform([base], "pain", "Boulangerie").length).toBe(1);
    expect(pipe.transform([base], "lait", "Boulangerie").length).toBe(0);
  });
  it("excludes expired and unavailable listings", () => {
    const expired = {
      ...base,
      expiryDate: new Date(Date.now() - 86400000).toISOString(),
    };
    const empty = { ...base, availableQuantity: 0 };
    expect(pipe.transform([expired, empty]).length).toBe(0);
  });
});
