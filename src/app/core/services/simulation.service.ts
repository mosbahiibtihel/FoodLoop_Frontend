import { apiUrl } from "../config/api.config";
import { Injectable } from "@angular/core";
import { Action, Store } from "@ngrx/store";
import { HttpClient } from "@angular/common/http";
import { firstValueFrom } from "rxjs";
import { FoodListing, Reservation, User } from "../models/foodloop.models";
import * as A from "../store/foodloop.actions";
import { selectReservations } from "../store/foodloop.selectors";
import { FoodListingService } from "./food-listing.service";
import { NotificationService } from "./notification.service";
import { ReservationService } from "./reservation.service";
import { RestaurantService } from "./restaurant.service";

@Injectable({ providedIn: "root" })
export class SimulationService {
  constructor(
    private http: HttpClient,
    private store: Store,
    private listings: FoodListingService,
    private reservations: ReservationService,
    private notifications: NotificationService,
    private restaurants: RestaurantService,
  ) {}

  async *run(): AsyncGenerator<Action> {
    const users = await firstValueFrom(this.http.get<User[]>(apiUrl("/users")));
    const merchant = users.find((user) => user.role === "merchant");
    const association = this.chooseActiveAssociation(
      users,
      await firstValueFrom(this.store.select(selectReservations)),
    );
    const restaurant = (await firstValueFrom(this.restaurants.getAll())).find(
      (item) => item.city.toLocaleLowerCase("fr") === "monastir",
    );
    if (!merchant || !association || !restaurant)
      throw new Error(
        "Le scénario nécessite un commerçant, une association et un restaurant de Monastir dans les données.",
      );

    const now = new Date();
    const at = now.toISOString();
    const offer: FoodListing = {
      id: `simulation-${now.getTime()}`,
      merchantId: merchant.id,
      merchantName: restaurant.name,
      restaurantId: restaurant.id,
      title: "Couscous tunisien · Démonstration",
      description:
        "Offre créée par FoodLoop Live Simulation. Données de démonstration enregistrées dans JSON Server.",
      category: "Plats préparés",
      initialQuantity: 15,
      availableQuantity: 15,
      priceOriginal: 5,
      priceReduced: 2.5,
      expiryDate: new Date(now.getTime() + 60 * 60_000).toISOString(),
      pickupStartTime: "17:30",
      pickupEndTime: "18:30",
      location: `${restaurant.address}, ${restaurant.city}`,
      status: "available",
      createdAt: at,
    };
    const savedOffer = await this.listings.create(offer);
    yield A.simulationOfferPublished({
      offer: savedOffer,
      at: new Date().toISOString(),
    });

    const active = (
      await firstValueFrom(this.store.select(selectReservations))
    ).some(
      (reservation) =>
        reservation.citizenId === association.id &&
        reservation.status === "completed",
    );
    yield A.simulationMatchingCompleted({
      match: {
        associationId: association.id,
        associationName: association.name,
        reason: active
          ? "Association du réseau ayant déjà terminé une collecte."
          : "Association inscrite dans le réseau FoodLoop.",
      },
      at: new Date().toISOString(),
    });

    const reservation = await this.reservations.createForUser(
      savedOffer.id,
      3,
      association,
    );
    yield A.simulationReservationCreated({
      reservation,
      at: new Date().toISOString(),
    });

    for (const recipient of [merchant, association]) {
      const notification = await this.notifications.create(
        recipient.id,
        `Simulation FoodLoop : 3 portions de couscous réservées à ${restaurant.city}. Collecte à confirmer.`,
        "reservation",
      );
      yield A.simulationNotificationDispatched({
        notification,
        at: new Date().toISOString(),
      });
    }

    await this.reservations.changeStatusAs(
      reservation.id,
      "confirmed",
      merchant,
    );
    await this.reservations.changeStatusAs(
      reservation.id,
      "completed",
      merchant,
    );
    yield A.simulationPickupConfirmed({
      reservationId: reservation.id,
      at: new Date().toISOString(),
    });
    yield A.simulationImpactUpdated({
      portionsSaved: reservation.quantity,
      savingsTnd:
        (savedOffer.priceOriginal - savedOffer.priceReduced) *
        reservation.quantity,
      at: new Date().toISOString(),
    });
    yield A.simulationFinished({ at: new Date().toISOString() });
  }

  private chooseActiveAssociation(
    users: User[],
    reservations: Reservation[],
  ): User | undefined {
    const associationIds = new Set(
      users
        .filter((user) => user.role === "association")
        .map((user) => user.id),
    );
    const completedAssociationIds = new Set(
      reservations
        .filter(
          (reservation) =>
            reservation.status === "completed" &&
            associationIds.has(reservation.citizenId),
        )
        .map((reservation) => reservation.citizenId),
    );
    return (
      users.find((user) => completedAssociationIds.has(user.id)) ??
      users.find((user) => user.role === "association")
    );
  }
}
