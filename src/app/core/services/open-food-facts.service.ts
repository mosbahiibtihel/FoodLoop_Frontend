import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable, map } from "rxjs";
import { FoodProduct } from "../models/foodloop.models";
@Injectable({ providedIn: "root" })
export class OpenFoodFactsService {
  private http = inject(HttpClient);
  search(query: string): Observable<FoodProduct[]> {
    const params = new HttpParams()
      .set("search_terms", query)
      .set("fields", "product_name,categories,image_front_small_url,brands")
      .set("page_size", "8");
    return this.http
      .get<{
        products?: FoodProduct[];
      }>("https://world.openfoodfacts.org/cgi/search.pl", {
        params: params.set("json", "1"),
      })
      .pipe(map((r) => r.products ?? []));
  }
}
