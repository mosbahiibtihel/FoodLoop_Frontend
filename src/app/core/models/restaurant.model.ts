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
