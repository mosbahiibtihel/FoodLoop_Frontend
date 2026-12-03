import { apiUrl } from "../config/api.config";
import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Store } from "@ngrx/store";
import { firstValueFrom } from "rxjs";
import { addReview, setReviews } from "../store/foodloop.actions";
import { selectReservations, selectUser } from "../store/foodloop.selectors";
import { Review } from "../models/foodloop.models";
@Injectable({ providedIn: "root" })
export class ReviewService {
  private readonly api = apiUrl("/reviews");
  constructor(
    private http: HttpClient,
    private store: Store,
  ) {}
  async loadAll(): Promise<void> {
    const reviews = await firstValueFrom(this.http.get<Review[]>(this.api));
    this.store.dispatch(setReviews({ reviews }));
  }
  async create(
    reservationId: string,
    rating: number,
    comment = "",
  ): Promise<void> {
    const [reservations, user] = await Promise.all([
      firstValueFrom(this.store.select(selectReservations)),
      firstValueFrom(this.store.select(selectUser)),
    ]);
    const reservation = reservations.find((item) => item.id === reservationId);
    if (
      !user ||
      !reservation ||
      reservation.citizenId !== user.id ||
      reservation.status !== "completed"
    )
      throw new Error(
        "Un avis est possible uniquement après une collecte terminée.",
      );
    if (!Number.isInteger(rating) || rating < 1 || rating > 5)
      throw new Error("La note doit être comprise entre 1 et 5.");
    const review: Review = {
      id: `review-${Date.now()}`,
      reservationId,
      merchantId: reservation.merchantId,
      authorName: user.name,
      rating,
      comment,
      createdAt: new Date().toISOString(),
    };
    const saved = await firstValueFrom(
      this.http.post<Review>(this.api, review),
    );
    this.store.dispatch(addReview({ review: saved }));
  }
}
