import { apiUrl } from "../config/api.config";
import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Store } from "@ngrx/store";
import { firstValueFrom } from "rxjs";
import {
  reserveListing,
  setReservationStatus,
  setReservations,
} from "../store/foodloop.actions";
import {
  selectListings,
  selectReservations,
  selectUser,
} from "../store/foodloop.selectors";
import {
  Reservation,
  ReservationStatus,
  User,
} from "../models/foodloop.models";

export interface ReservationOrderDetails {
  pickupName: string;
  pickupPhone: string;
  pickupTime: string;
}

@Injectable({ providedIn: "root" })
export class ReservationService {
  private readonly api = apiUrl("/reservations");

  constructor(
    private http: HttpClient,
    private store: Store,
  ) {}

  async loadAll(): Promise<void> {
    const reservations = await firstValueFrom(
      this.http.get<Reservation[]>(this.api),
    );
    this.store.dispatch(setReservations({ reservations }));
  }

  async create(
    listingId: string,
    quantity: number,
    details: ReservationOrderDetails,
  ): Promise<Reservation> {
    const user = await firstValueFrom(this.store.select(selectUser));
    if (!user || !["citizen", "association"].includes(user.role)) {
      throw new Error("Connectez-vous avec un compte citoyen ou association.");
    }
    return this.createForUser(listingId, quantity, user, details);
  }

  /** Runs the same stock checks for an explicitly selected actor, used by the NgRx demo workflow. */
  async createForUser(
    listingId: string,
    quantity: number,
    user: User,
    details?: ReservationOrderDetails,
  ): Promise<Reservation> {
    if (!["citizen", "association"].includes(user.role))
      throw new Error("Seuls les citoyens et associations peuvent réserver.");
    const listings = await firstValueFrom(this.store.select(selectListings));
    const listing = listings.find((item) => item.id === listingId);
    if (!listing) throw new Error("Annonce introuvable.");
    if (new Date(listing.expiryDate).getTime() < Date.now())
      throw new Error("Cette annonce est expirée.");
    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > listing.availableQuantity
    )
      throw new Error("Quantité indisponible.");

    const reservation: Reservation = {
      id: `res-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      listingId,
      listingTitle: listing.title,
      merchantId: listing.merchantId,
      citizenId: user.id,
      citizenName: user.name,
      quantity,
      totalPrice: Math.round(quantity * listing.priceReduced * 100) / 100,
      pickupName: details?.pickupName ?? user.name,
      pickupPhone: details?.pickupPhone ?? user.phone ?? "",
      pickupTime: details?.pickupTime ?? listing.pickupStartTime,
      status: "pending",
      requestedAt: new Date().toISOString(),
    };
    // The API validates the stock and persists the order and stock change together.
    const saved = await firstValueFrom(
      this.http.post<Reservation>(this.api, reservation),
    );
    this.store.dispatch(reserveListing({ reservation: saved }));
    return saved;
  }

  async changeStatus(id: string, status: ReservationStatus): Promise<void> {
    const user = await firstValueFrom(this.store.select(selectUser));
    if (!user) throw new Error("Vous devez être connecté.");
    return this.changeStatusAs(id, status, user);
  }

  async changeStatusAs(
    id: string,
    status: ReservationStatus,
    actor: User,
  ): Promise<void> {
    const reservations = await firstValueFrom(
      this.store.select(selectReservations),
    );
    const reservation = reservations.find((item) => item.id === id);
    if (!reservation) throw new Error("Réservation introuvable.");
    const isAdmin = actor.role === "admin";
    const isMerchantOwner =
      actor.role === "merchant" && reservation.merchantId === actor.id;
    const isReservationOwner =
      ["citizen", "association"].includes(actor.role) &&
      reservation.citizenId === actor.id &&
      status === "cancelled";
    if (!isAdmin && !isMerchantOwner && !isReservationOwner)
      throw new Error(
        "Vous n’avez pas la permission de modifier cette réservation.",
      );

    const allowed: Record<ReservationStatus, ReservationStatus[]> = {
      pending: ["confirmed", "rejected", "cancelled"],
      confirmed: ["completed"],
      rejected: [],
      cancelled: [],
      completed: [],
    };
    if (!allowed[reservation.status].includes(status))
      throw new Error(
        `Transition interdite : ${reservation.status} → ${status}.`,
      );

    await firstValueFrom(
      this.http.patch<Reservation>(`${this.api}/${encodeURIComponent(id)}`, {
        status,
      }),
    );
    this.store.dispatch(setReservationStatus({ id, status }));
  }
}
