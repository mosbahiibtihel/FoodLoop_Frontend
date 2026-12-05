import { Restaurant } from "./restaurant.model";

export interface RestaurantMapBubble {
  id: string;
  city: string;
  restaurants: Restaurant[];
  x: number;
  y: number;
  latitude: number;
  longitude: number;
  coordinateAccuracy: "exact" | "city-estimate";
  availableOffers: number;
  availablePortions: number;
  expiringOffers: number;
}

export interface UserMapPosition {
  latitude: number;
  longitude: number;
  x: number;
  y: number;
}

export interface BaseMapTile {
  url: string;
  left: number;
  top: number;
}
