import { apiUrl } from "../config/api.config";
import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Store } from "@ngrx/store";
import { ToastrService } from "ngx-toastr";
import { firstValueFrom } from "rxjs";
import {
  addNotification,
  markNotificationRead,
  setNotifications,
} from "../store/foodloop.actions";
import { Notification } from "../models/foodloop.models";

@Injectable({ providedIn: "root" })
export class NotificationService {
  private readonly api = apiUrl("/notifications");
  constructor(
    private http: HttpClient,
    private store: Store,
    private toast: ToastrService,
  ) {}

  async loadAll(): Promise<void> {
    const notifications = await firstValueFrom(
      this.http.get<Notification[]>(this.api),
    );
    this.store.dispatch(setNotifications({ notifications }));
  }

  async create(
    userId: string,
    message: string,
    type: Notification["type"] = "admin",
  ): Promise<Notification> {
    const notification: Notification = {
      id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      userId,
      type,
      message,
      read: false,
      createdAt: new Date().toISOString(),
    };
    const saved = await firstValueFrom(
      this.http.post<Notification>(this.api, notification),
    );
    this.store.dispatch(addNotification({ notification: saved }));
    this.toast.success(message, "FoodLoop");
    return saved;
  }

  notify(
    userId: string,
    message: string,
    type: Notification["type"] = "admin",
  ): void {
    this.store.dispatch(
      addNotification({
        notification: {
          id: `n-${Date.now()}`,
          userId,
          type,
          message,
          read: false,
          createdAt: new Date().toISOString(),
        },
      }),
    );
    this.toast.success(message, "FoodLoop");
  }

  async markRead(id: string): Promise<void> {
    await firstValueFrom(this.http.patch(`${this.api}/${id}`, { read: true }));
    this.store.dispatch(markNotificationRead({ id }));
  }
}
