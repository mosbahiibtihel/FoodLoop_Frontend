import { Injectable } from "@angular/core";

/** Stores each user's saved listing IDs in this browser. */
@Injectable({ providedIn: "root" })
export class FavoriteService {
  private readonly storageKey = "foodloop-favorites";

  getIds(userId: string): string[] {
    return this.readAll()[userId] ?? [];
  }

  has(userId: string, listingId: string): boolean {
    return this.getIds(userId).includes(listingId);
  }

  toggle(userId: string, listingId: string): void {
    const favorites = this.readAll();
    const userFavorites = new Set(favorites[userId] ?? []);
    if (userFavorites.has(listingId)) userFavorites.delete(listingId);
    else userFavorites.add(listingId);
    favorites[userId] = [...userFavorites];
    if (typeof localStorage !== "undefined")
      localStorage.setItem(this.storageKey, JSON.stringify(favorites));
  }

  private readAll(): Record<string, string[]> {
    if (typeof localStorage === "undefined") return {};
    try {
      return JSON.parse(
        localStorage.getItem(this.storageKey) ?? "{}",
      ) as Record<string, string[]>;
    } catch {
      localStorage.removeItem(this.storageKey);
      return {};
    }
  }
}
