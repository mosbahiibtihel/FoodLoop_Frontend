import { apiUrl } from "../config/api.config";
import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Store } from "@ngrx/store";
import { firstValueFrom } from "rxjs";
import { login, logout } from "../store/foodloop.actions";
import { User, UserRole } from "../models/foodloop.models";

interface AuthResponse {
  user: User;
  token: string;
}
export interface RegistrationData {
  name: string;
  email: string;
  password: string;
  phone: string;
  role: Exclude<UserRole, "admin">;
}

@Injectable({ providedIn: "root" })
export class AuthService {
  private readonly api = apiUrl("/auth");
  private readonly sessionKey = "foodloop-session";
  readonly ready: Promise<void>;

  constructor(
    private http: HttpClient,
    private store: Store,
  ) {
    this.ready = this.restoreSession();
  }

  async signIn(email: string, password: string): Promise<User> {
    const response = await firstValueFrom(
      this.http.post<AuthResponse>(`${this.api}/login`, { email, password }),
    );
    this.saveSession(response);
    return response.user;
  }

  async register(data: RegistrationData): Promise<User> {
    const response = await firstValueFrom(
      this.http.post<AuthResponse>(`${this.api}/register`, data),
    );
    this.saveSession(response);
    return response.user;
  }

  signOut(): void {
    const token = this.readSession()?.token;
    if (token)
      void firstValueFrom(
        this.http.post(`${this.api}/logout`, { token }),
      ).catch(() => undefined);
    if (typeof sessionStorage !== "undefined")
      sessionStorage.removeItem(this.sessionKey);
    this.store.dispatch(logout());
  }

  private saveSession(response: AuthResponse): void {
    if (typeof sessionStorage !== "undefined")
      sessionStorage.setItem(this.sessionKey, JSON.stringify(response));
    this.store.dispatch(login({ user: response.user }));
  }

  private async restoreSession(): Promise<void> {
    const session = this.readSession();
    if (!session?.token) return;
    try {
      const valid = await firstValueFrom(
        this.http.post<AuthResponse>(`${this.api}/session`, {
          token: session.token,
        }),
      );
      this.saveSession(valid);
    } catch {
      if (typeof sessionStorage !== "undefined")
        sessionStorage.removeItem(this.sessionKey);
    }
  }

  private readSession(): Partial<AuthResponse> | null {
    if (typeof sessionStorage === "undefined") return null;
    try {
      return JSON.parse(
        sessionStorage.getItem(this.sessionKey) ?? "null",
      ) as Partial<AuthResponse> | null;
    } catch {
      sessionStorage.removeItem(this.sessionKey);
      return null;
    }
  }
}
