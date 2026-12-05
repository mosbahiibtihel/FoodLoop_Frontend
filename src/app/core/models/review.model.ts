export interface Review {
  id: string;
  reservationId: string;
  merchantId: string;
  authorName: string;
  rating: number;
  comment?: string;
  createdAt: string;
}
