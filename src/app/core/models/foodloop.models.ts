export type UserRole = "merchant" | "citizen" | "association" | "admin";
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
}
export type ListingStatus = "available" | "reserved" | "expired";
export interface Restaurant {
  id: string;
  name: string;
  category: string;
  city: string;
  address: string;
  phone: string;
  rating: number;
  reviewCount: number;
  isActive: boolean;
  description: string;
  imageUrl: string;
  latitude?: number;
  longitude?: number;
  coordinateAccuracy?: "exact" | "city-estimate";
}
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
export type ReservationStatus =
  | "pending"
  | "confirmed"
  | "rejected"
  | "cancelled"
  | "completed";
export interface Reservation {
  id: string;
  listingId: string;
  listingTitle: string;
  merchantId: string;
  citizenId: string;
  citizenName: string;
  quantity: number;
  totalPrice?: number;
  pickupName?: string;
  pickupPhone?: string;
  pickupTime?: string;
  status: ReservationStatus;
  requestedAt: string;
}
export interface Notification {
  id: string;
  userId: string;
  type: "reservation" | "review" | "admin";
  message: string;
  read: boolean;
  createdAt: string;
}
export interface Review {
  id: string;
  reservationId: string;
  merchantId: string;
  authorName: string;
  rating: number;
  comment?: string;
  createdAt: string;
}

export interface FoodProduct {
  product_name?: string;
  categories?: string;
  image_front_small_url?: string;
  brands?: string;
}
