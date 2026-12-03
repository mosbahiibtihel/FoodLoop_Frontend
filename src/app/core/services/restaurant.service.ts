import { apiUrl } from "../config/api.config";
import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { Restaurant } from "../models/foodloop.models";

@Injectable({ providedIn: "root" })
export class RestaurantService {
  private readonly api = apiUrl("/restaurants");
  constructor(private http: HttpClient) {}
  getAll(): Observable<Restaurant[]> {
    return this.http.get<Restaurant[]>(this.api);
  }
  getById(id: string): Observable<Restaurant> {
    return this.http.get<Restaurant>(`${this.api}/${id}`);
  }
}
