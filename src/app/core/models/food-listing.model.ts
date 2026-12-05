export type ListingStatus = "available" | "reserved" | "expired";

export interface FoodListing {
  id: string;
  restaurantId?: string;
  merchantId: string;
  merchantName: string;
  title: string;
  description: string;
  category: string;
  initialQuantity: number;
  availableQuantity: number;
  priceOriginal: number;
  priceReduced: number;
  expiryDate: string;
  pickupStartTime: string;
  pickupEndTime: string;
  location: string;
  imageUrl?: string;
  status: ListingStatus;
  createdAt: string;
}
