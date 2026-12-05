import { Component, OnInit, signal } from "@angular/core";
import { FormBuilder, Validators } from "@angular/forms";
import { Store } from "@ngrx/store";
import { Router } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import { Observable } from "rxjs";
import { FoodListing, FoodProduct, User } from "../../core/models";
import { FoodListingService } from "../../core/services/food-listing.service";
import {
  selectListings,
  selectUser,
  selectProducts,
  selectProductsLoading,
} from "../../core/store/foodloop.selectors";
import { searchProducts } from "../../core/store/foodloop.actions";
import { FoodFilterPipe } from "../../shared/pipes/food-filter.pipe";
import { FavoriteService } from "../../core/services/favorite.service";
@Component({
  selector: "app-listings",
  templateUrl: "./listings.component.html",
})
export class ListingsComponent implements OnInit {
  showForm = signal(false);
  editingId: string | null = null;
  query = signal("");
  category = signal("");
  showFavorites = signal(false);
  currentPage = signal(1);
  readonly pageSize = 12;
  productQuery = "";
  listings: FoodListing[] = [];
  user: User | null = null;
  listings$: Observable<FoodListing[]> = this.store.select(selectListings);
  user$: Observable<User | null> = this.store.select(selectUser);
  products$ = this.store.select(selectProducts);
  productsLoading$ = this.store.select(selectProductsLoading);
  form = this.fb.group({
    title: ["", [Validators.required, Validators.minLength(2)]],
    category: ["Boulangerie", Validators.required],
    description: ["", [Validators.required, Validators.minLength(8)]],
    quantity: [1, [Validators.required, Validators.min(1)]],
    priceOriginal: [10, [Validators.required, Validators.min(0.01)]],
    priceReduced: [5, [Validators.required, Validators.min(0)]],
    expiryDate: [
      new Date(Date.now() + 86400000).toISOString().slice(0, 10),
      Validators.required,
    ],
    location: ["Tunis", Validators.required],
    imageUrl: [""],
  });
  constructor(
    private store: Store,
    private fb: FormBuilder,
    private listingService: FoodListingService,
    private toast: ToastrService,
    private router: Router,
    private favorites: FavoriteService,
  ) {}
  ngOnInit(): void {
    this.listings$.subscribe((v) => (this.listings = v));
    this.user$.subscribe((v) => (this.user = v));
  }
  toggleForm(): void {
    this.showForm.update((value) => !value);
  }
  onFilter(value: { query: string; category: string }): void {
    this.query.set(value.query);
    this.category.set(value.category);
    this.currentPage.set(1);
  }
  get categories(): string[] {
    return [...new Set(this.listings.map((listing) => listing.category))].sort(
      (left, right) => left.localeCompare(right, "fr"),
    );
  }
  get filteredListings(): FoodListing[] {
    const filtered = new FoodFilterPipe().transform(
      this.listings,
      this.query(),
      this.category(),
    );
    if (!this.showFavorites() || !this.user) return filtered;
    const favoriteIds = new Set(this.favorites.getIds(this.user.id));
    return filtered.filter((listing) => favoriteIds.has(listing.id));
  }
  toggleFavoritesFilter(): void {
    if (!this.user) {
      void this.router.navigate(["/login"], {
        queryParams: { returnUrl: "/listings" },
      });
      return;
    }
    this.showFavorites.update((show) => !show);
    this.currentPage.set(1);
  }
  get pagedListings(): FoodListing[] {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filteredListings.slice(start, start + this.pageSize);
  }
  get pageCount(): number {
    return Math.max(1, Math.ceil(this.filteredListings.length / this.pageSize));
  }
  changePage(page: number): void {
    this.currentPage.set(Math.min(this.pageCount, Math.max(1, page)));
  }
  canManage(): boolean {
    return this.user?.role === "merchant" || this.user?.role === "admin";
  }
  async publish(): Promise<void> {
    if (this.form.invalid || !this.user || !this.canManage()) return;
    const v = this.form.getRawValue();
    if (Number(v.priceReduced) > Number(v.priceOriginal)) {
      this.toast.error("Le prix réduit doit être inférieur au prix initial.");
      return;
    }
    const qty = Number(v.quantity);
    const existing = this.editingId
      ? this.listings.find((x) => x.id === this.editingId)
      : undefined;
    const alreadyReserved = existing
      ? existing.initialQuantity - existing.availableQuantity
      : 0;
    if (qty < alreadyReserved) {
      this.toast.error(
        `La quantité initiale ne peut pas être inférieure aux ${alreadyReserved} unités déjà réservées.`,
      );
      return;
    }
    const listing: FoodListing = {
      id: existing?.id || `l-${Date.now()}`,
      merchantId: existing?.merchantId || this.user.id,
      merchantName: existing?.merchantName || this.user.name,
      title: v.title!,
      description: v.description!,
      category: v.category!,
      initialQuantity: qty,
      availableQuantity: qty - alreadyReserved,
      priceOriginal: Number(v.priceOriginal),
      priceReduced: Number(v.priceReduced),
      expiryDate: new Date(v.expiryDate!).toISOString(),
      pickupStartTime: existing?.pickupStartTime || "16:00",
      pickupEndTime: existing?.pickupEndTime || "19:00",
      location: v.location!,
      imageUrl: v.imageUrl || undefined,
      status: qty === alreadyReserved ? "reserved" : "available",
      createdAt: existing?.createdAt || new Date().toISOString(),
    };
    try {
      if (existing) {
        await this.listingService.update(listing);
        this.toast.success("Annonce modifiée et enregistrée.");
      } else {
        await this.listingService.create(listing);
        this.toast.success("Annonce publiée et enregistrée.");
      }
    } catch {
      this.toast.error(
        "Impossible d’enregistrer l’annonce. Vérifiez que JSON Server est démarré.",
      );
      return;
    }
    this.editingId = null;
    this.showForm.set(false);
    this.form.reset({
      title: "",
      category: "Boulangerie",
      description: "",
      quantity: 1,
      priceOriginal: 10,
      priceReduced: 5,
      expiryDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
      location: "Tunis",
      imageUrl: "",
    });
  }
  edit(item: FoodListing): void {
    this.editingId = item.id;
    this.form.patchValue({
      title: item.title,
      category: item.category,
      description: item.description,
      quantity: item.initialQuantity,
      priceOriginal: item.priceOriginal,
      priceReduced: item.priceReduced,
      expiryDate: item.expiryDate.slice(0, 10),
      location: item.location,
      imageUrl: item.imageUrl || "",
    });
    this.showForm.set(true);
  }
  async remove(item: FoodListing): Promise<void> {
    try {
      await this.listingService.remove(item.id);
      this.toast.info("Annonce supprimée.");
    } catch {
      this.toast.error("Suppression impossible. Vérifiez JSON Server.");
    }
  }
  async reserve(item: FoodListing): Promise<void> {
    if (!this.user) {
      this.toast.info("Connectez-vous pour continuer votre commande.");
      await this.router.navigate(["/login"], {
        queryParams: { returnUrl: `/listings/${item.id}` },
      });
      return;
    }
    if (!["citizen", "association"].includes(this.user.role)) {
      this.toast.error(
        "La commande est réservée aux citoyens et associations.",
      );
      return;
    }
    await this.router.navigate(["/listings", item.id]);
  }
  details(item: FoodListing): void {
    void this.router.navigate(["/listings", item.id]);
  }
  searchProducts(): void {
    if (this.productQuery.trim())
      this.store.dispatch(searchProducts({ query: this.productQuery.trim() }));
  }
  useProduct(p: FoodProduct): void {
    this.form.patchValue({
      title: p.product_name || "",
      category: p.categories || "Alimentaire",
      imageUrl: p.image_front_small_url || "",
    });
    this.showForm.set(true);
  }
}
