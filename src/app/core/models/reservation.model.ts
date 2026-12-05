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
