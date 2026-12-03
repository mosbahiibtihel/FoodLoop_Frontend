import { apiUrl } from "../config/api.config";
import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Store } from "@ngrx/store";
import { combineLatest, of, timer } from "rxjs";
import { catchError, map, shareReplay } from "rxjs/operators";
import { Restaurant, User } from "../models/foodloop.models";
import { ImpactAnalyticsService } from "./impact-analytics.service";
import { FoodLoopRescueCopilotService } from "./foodloop-rescue-copilot.service";
import { FoodListingService } from "./food-listing.service";
import { selectReservations } from "../store/foodloop.selectors";

@Injectable({ providedIn: "root" })
export class DashboardService {
  private readonly restaurants$ = this.http
    .get<Restaurant[]>(apiUrl("/restaurants"))
    .pipe(catchError(() => of([] as Restaurant[])));
  private readonly users$ = this.http
    .get<User[]>(apiUrl("/users"))
    .pipe(catchError(() => of([] as User[])));

  readonly analytics$ = combineLatest([
    this.listingService.listings$,
    this.store.select(selectReservations),
    this.restaurants$,
    this.users$,
    timer(0, 60_000),
  ]).pipe(
    map(([listings, reservations, restaurants, users]) => ({
      ...this.analytics.calculate(listings, reservations, restaurants, users),
      insights: this.copilot.analyze(
        listings,
        reservations,
        restaurants,
        users,
      ),
    })),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  constructor(
    private store: Store,
    private listingService: FoodListingService,
    private http: HttpClient,
    private analytics: ImpactAnalyticsService,
    private copilot: FoodLoopRescueCopilotService,
  ) {}
}
