import { apiUrl } from "../config/api.config";
import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Store } from "@ngrx/store";
import { firstValueFrom, Observable } from "rxjs";
import {
  addListing,
  updateListing,
  deleteListing,
  setListings,
} from "../store/foodloop.actions";
import { FoodListing } from "../models/foodloop.models";
import { selectListings } from "../store/foodloop.selectors";

@Injectable({ providedIn: "root" })
export class FoodListingService {
  private readonly api = apiUrl("/listings");
  readonly listings$: Observable<FoodListing[]> =
    this.store.select(selectListings);
  constructor(
    private http: HttpClient,
    private store: Store,
  ) {}
  async loadAll(): Promise<void> {
    const listings = await firstValueFrom(
      this.http.get<FoodListing[]>(this.api),
    );
    this.store.dispatch(setListings({ listings }));
  }
  async create(listing: FoodListing): Promise<FoodListing> {
    const saved = await firstValueFrom(
      this.http.post<FoodListing>(this.api, listing),
    );
    this.store.dispatch(addListing({ listing: saved }));
    return saved;
  }
  async update(listing: FoodListing): Promise<void> {
    const saved = await firstValueFrom(
      this.http.put<FoodListing>(`${this.api}/${listing.id}`, listing),
    );
    this.store.dispatch(updateListing({ listing: saved }));
  }
  async remove(id: string): Promise<void> {
    await firstValueFrom(this.http.delete(`${this.api}/${id}`));
    this.store.dispatch(deleteListing({ id }));
  }
  async updateQuantity(listing: FoodListing): Promise<void> {
    const saved = await firstValueFrom(
      this.http.patch<FoodListing>(`${this.api}/${listing.id}`, {
        availableQuantity: listing.availableQuantity,
        status: listing.status,
      }),
    );
    this.store.dispatch(updateListing({ listing: saved }));
  }
}
