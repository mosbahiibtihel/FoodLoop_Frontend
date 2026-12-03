import { Injectable } from "@angular/core";
import { FoodListing, Restaurant } from "../models/foodloop.models";
import {
  BaseMapTile,
  RestaurantMapBubble,
  UserMapPosition,
} from "../models/restaurant-map.models";

const CITY_CENTERS: Record<string, [number, number]> = {
  tunis: [36.80278, 10.17972],
  sousse: [35.82556, 10.64111],
  sfax: [34.74056, 10.76028],
  monastir: [35.79, 10.82],
  nabeul: [36.45, 10.73333],
  mahdia: [35.52, 11.07],
  bizerte: [37.29, 9.87],
  gabes: [33.88333, 10.11667],
  kairouan: [35.68, 10.1],
  djerba: [33.8076, 10.8451],
};
const MAP = {
  centerLat: 34.5,
  centerLng: 9.5,
  zoom: 7,
  width: 920,
  height: 620,
  tileSize: 256,
};
const MAP_BOUNDS = { north: 37.65, south: 30.1, west: 7.45, east: 11.75 };

@Injectable({ providedIn: "root" })
export class RestaurantMapService {
  toBubbles(
    restaurants: Restaurant[],
    listings: FoodListing[],
    now = new Date(),
  ): RestaurantMapBubble[] {
    const counts = new Map<
      string,
      { offers: number; portions: number; expiring: number }
    >();
    for (const listing of listings) {
      const minutes =
        (new Date(listing.expiryDate).getTime() - now.getTime()) / 60_000;
      if (
        listing.status !== "available" ||
        listing.availableQuantity <= 0 ||
        minutes < 0
      )
        continue;
      const total = counts.get(listing.restaurantId ?? "") ?? {
        offers: 0,
        portions: 0,
        expiring: 0,
      };
      total.offers++;
      total.portions += listing.availableQuantity;
      if (minutes <= 60) total.expiring++;
      counts.set(listing.restaurantId ?? "", total);
    }

    const clusterSlots = new Map<string, number>();
    return restaurants
      .filter((restaurant) => restaurant.isActive)
      .map((restaurant) => {
        const coordinate = this.coordinatesFor(restaurant);
        const city = this.normalize(restaurant.city);
        const slot = clusterSlots.get(city) ?? 0;
        clusterSlots.set(city, slot + 1);
        const totals = counts.get(restaurant.id) ?? {
          offers: 0,
          portions: 0,
          expiring: 0,
        };
        // City-estimate pins are slightly fanned around the city marker so each shop remains selectable.
        const angle = slot * 2.399963;
        const distance = slot ? 10 + Math.sqrt(slot) * 7 : 0;
        const projected = this.project(
          coordinate.latitude,
          coordinate.longitude,
        );
        const x = Math.max(
          18,
          Math.min(
            MAP.width - 18,
            projected.x +
              (coordinate.coordinateAccuracy === "city-estimate"
                ? Math.cos(angle) * distance
                : 0),
          ),
        );
        const y = Math.max(
          18,
          Math.min(
            MAP.height - 18,
            projected.y +
              (coordinate.coordinateAccuracy === "city-estimate"
                ? Math.sin(angle) * distance
                : 0),
          ),
        );
        return {
          id: `restaurant-${restaurant.id}`,
          city: restaurant.city,
          restaurants: [restaurant],
          ...coordinate,
          x,
          y,
          availableOffers: totals.offers,
          availablePortions: totals.portions,
          expiringOffers: totals.expiring,
        };
      })
      .sort(
        (a, b) =>
          a.city.localeCompare(b.city, "fr") ||
          a.restaurants[0].name.localeCompare(b.restaurants[0].name, "fr"),
      );
  }

  tiles(): BaseMapTile[] {
    const size = MAP.tileSize * 2 ** MAP.zoom;
    const centerX = ((MAP.centerLng + 180) / 360) * size;
    const centerY = this.latitudeToWorldY(MAP.centerLat, size);
    const left = centerX - MAP.width / 2;
    const top = centerY - MAP.height / 2;
    const minX = Math.floor(left / MAP.tileSize);
    const maxX = Math.floor((left + MAP.width) / MAP.tileSize);
    const minY = Math.floor(top / MAP.tileSize);
    const maxY = Math.floor((top + MAP.height) / MAP.tileSize);
    const result: BaseMapTile[] = [];
    for (let x = minX; x <= maxX; x++)
      for (let y = minY; y <= maxY; y++) {
        result.push({
          url: `https://tile.openstreetmap.org/${MAP.zoom}/${x}/${y}.png`,
          left: x * MAP.tileSize - left,
          top: y * MAP.tileSize - top,
        });
      }
    return result;
  }

  project(
    latitude: number,
    longitude: number,
  ): Pick<UserMapPosition, "x" | "y"> {
    const size = MAP.tileSize * 2 ** MAP.zoom;
    const x = ((longitude + 180) / 360) * size;
    const y = this.latitudeToWorldY(latitude, size);
    const centerX = ((MAP.centerLng + 180) / 360) * size;
    const centerY = this.latitudeToWorldY(MAP.centerLat, size);
    return { x: x - centerX + MAP.width / 2, y: y - centerY + MAP.height / 2 };
  }

  mapSize(): Pick<typeof MAP, "width" | "height"> {
    return { width: MAP.width, height: MAP.height };
  }
  isWithinTunisia(latitude: number, longitude: number): boolean {
    return (
      latitude >= MAP_BOUNDS.south &&
      latitude <= MAP_BOUNDS.north &&
      longitude >= MAP_BOUNDS.west &&
      longitude <= MAP_BOUNDS.east
    );
  }

  private latitudeToWorldY(latitude: number, size: number): number {
    const clamped = Math.max(-85.0511, Math.min(85.0511, latitude));
    const radians = (clamped * Math.PI) / 180;
    return (
      ((1 - Math.log(Math.tan(radians) + 1 / Math.cos(radians)) / Math.PI) /
        2) *
      size
    );
  }

  private coordinatesFor(
    restaurant: Restaurant,
  ): Pick<
    RestaurantMapBubble,
    "latitude" | "longitude" | "coordinateAccuracy"
  > {
    if (
      Number.isFinite(restaurant.latitude) &&
      Number.isFinite(restaurant.longitude)
    ) {
      return {
        latitude: restaurant.latitude!,
        longitude: restaurant.longitude!,
        coordinateAccuracy: restaurant.coordinateAccuracy ?? "exact",
      };
    }
    const center = CITY_CENTERS[this.normalize(restaurant.city)] ?? [34.5, 9.6];
    return {
      latitude: center[0],
      longitude: center[1],
      coordinateAccuracy: "city-estimate",
    };
  }

  private normalize(city: string): string {
    return city
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("fr")
      .trim();
  }
}
