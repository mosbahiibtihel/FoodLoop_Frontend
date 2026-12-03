import { FoodStatusPipe } from "./food-status.pipe";
describe("FoodStatusPipe", () => {
  const pipe = new FoodStatusPipe();
  it("translates known statuses", () => {
    expect(pipe.transform("pending")).toBe("En attente");
    expect(pipe.transform("completed")).toBe("Terminée");
  });
  it("keeps unknown values unchanged", () => {
    expect(pipe.transform("custom")).toBe("custom");
  });
});
