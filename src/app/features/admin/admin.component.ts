import { apiUrl } from "../../core/config/api.config";
import { Component, OnInit } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { firstValueFrom } from "rxjs";
import { ToastrService } from "ngx-toastr";
import { FoodListingService } from "../../core/services/food-listing.service";
import { ReservationService } from "../../core/services/reservation.service";
import { ReviewService } from "../../core/services/review.service";
import { NotificationService } from "../../core/services/notification.service";
import { UserRole } from "../../core/models/foodloop.models";

type Collection =
  | "restaurants"
  | "users"
  | "listings"
  | "reservations"
  | "reviews"
  | "notifications";

interface AdminRecord {
  id: string | number;
  name?: string;
  title?: string;
  listingTitle?: string;
  message?: string;
  email?: string;
  role?: UserRole;
  status?: string;
  type?: string;
  [key: string]: unknown;
}

type AdminRecordDraft = Omit<AdminRecord, "id"> & {
  id?: string | number | null;
};

function isAdminRecordDraft(value: unknown): value is AdminRecordDraft {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

@Component({
  selector: "app-admin",
  templateUrl: "./admin.component.html",
})
export class AdminComponent implements OnInit {
  readonly collections: Collection[] = [
    "users",
    "restaurants",
    "listings",
    "reservations",
    "reviews",
    "notifications",
  ];
  readonly labels: Record<Collection, string> = {
    restaurants: "Restaurants",
    users: "Utilisateurs",
    listings: "Annonces",
    reservations: "Réservations",
    reviews: "Avis",
    notifications: "Notifications",
  };
  readonly roleFilters: { label: string; value: "all" | UserRole }[] = [
    { label: "Tous", value: "all" },
    { label: "Commerçants", value: "merchant" },
    { label: "Associations", value: "association" },
    { label: "Citoyens", value: "citizen" },
    { label: "Admins", value: "admin" },
  ];
  collection: Collection = "users";
  userRoleFilter: "all" | UserRole = "all";
  records: AdminRecord[] = [];
  editor = "{\n  \n}";
  editingId: string | number | null = null;
  loading = false;
  saving = false;
  error = "";
  formError = "";

  constructor(
    private http: HttpClient,
    private toast: ToastrService,
    private listings: FoodListingService,
    private reservations: ReservationService,
    private reviews: ReviewService,
    private notifications: NotificationService,
  ) {}
  ngOnInit(): void {
    void this.load();
  }

  get visibleRecords(): AdminRecord[] {
    return this.collection !== "users" || this.userRoleFilter === "all"
      ? this.records
      : this.records.filter((record) => record.role === this.userRoleFilter);
  }
  countRole(role: UserRole): number {
    return this.records.filter((record) => record.role === role).length;
  }

  async selectCollection(collection: Collection): Promise<void> {
    this.collection = collection;
    this.userRoleFilter = "all";
    this.newRecord();
    await this.load();
  }
  async load(): Promise<void> {
    this.loading = true;
    this.error = "";
    try {
      this.records = await firstValueFrom(
        this.http.get<AdminRecord[]>(apiUrl(`/${this.collection}`)),
      );
    } catch {
      this.error =
        "Chargement impossible. Vérifiez que JSON Server est démarré.";
    } finally {
      this.loading = false;
    }
  }
  newRecord(): void {
    this.editingId = null;
    this.editor =
      this.collection === "users"
        ? JSON.stringify(
            { name: "", email: "", role: "citizen", phone: "", password: "" },
            null,
            2,
          )
        : "{\n  \n}";
    this.formError = "";
  }
  editRecord(record: AdminRecord): void {
    this.editingId = record.id;
    this.editor = JSON.stringify(record, null, 2);
    this.formError = "";
  }

  async save(): Promise<void> {
    this.formError = "";
    let value: unknown;
    try {
      value = JSON.parse(this.editor);
    } catch {
      this.formError = "Le JSON contient une erreur de syntaxe.";
      return;
    }
    if (!isAdminRecordDraft(value)) {
      this.formError = "Saisissez un objet JSON.";
      return;
    }
    const id =
      this.editingId ??
      (value.id != null && value.id !== ""
        ? value.id
        : `${this.collection.slice(0, -1)}-${Date.now()}`);
    const record: AdminRecord = { ...value, id };
    this.saving = true;
    try {
      if (this.editingId !== null)
        await firstValueFrom(
          this.http.put(
            apiUrl(
              `/${this.collection}/${encodeURIComponent(String(this.editingId))}`,
            ),
            record,
          ),
        );
      else
        await firstValueFrom(
          this.http.post(apiUrl(`/${this.collection}`), record),
        );
      await this.refreshApplicationState();
      await this.load();
      this.newRecord();
      this.toast.success("Enregistrement sauvegardé.");
    } catch {
      this.formError =
        "Enregistrement impossible. Vérifiez les champs et JSON Server.";
    } finally {
      this.saving = false;
    }
  }

  async deleteRecord(record: AdminRecord): Promise<void> {
    if (record.id === undefined || record.id === null) {
      this.error =
        "Suppression impossible : cet enregistrement n’a pas d’identifiant.";
      return;
    }
    try {
      await firstValueFrom(
        this.http.delete(
          apiUrl(
            `/${this.collection}/${encodeURIComponent(String(record.id))}`,
          ),
        ),
      );
      if (this.editingId === record.id) this.newRecord();
      await this.refreshApplicationState();
      await this.load();
      this.toast.info("Enregistrement supprimé.");
    } catch {
      this.error = "Suppression impossible. Vérifiez JSON Server.";
    }
  }

  private async refreshApplicationState(): Promise<void> {
    if (this.collection === "listings") await this.listings.loadAll();
    if (this.collection === "reservations") await this.reservations.loadAll();
    if (this.collection === "reviews") await this.reviews.loadAll();
    if (this.collection === "notifications") await this.notifications.loadAll();
  }
}
