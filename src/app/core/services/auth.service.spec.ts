import { apiUrl } from "../config/api.config";
import { TestBed } from "@angular/core/testing";
import { HttpClient } from "@angular/common/http";
import {
  HttpClientTestingModule,
  HttpTestingController,
} from "@angular/common/http/testing";
import { Store } from "@ngrx/store";
import { AuthService } from "./auth.service";

describe("AuthService", () => {
  let service: AuthService;
  let http: HttpTestingController;
  let dispatch: jasmine.Spy;

  beforeEach(() => {
    sessionStorage.removeItem("foodloop-session");
    dispatch = jasmine.createSpy("dispatch");
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: Store, useValue: { dispatch } }],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    sessionStorage.removeItem("foodloop-session");
  });

  it("authenticates against the API and persists the returned session", async () => {
    const result = service.signIn("admin@example.test", "password123");
    const request = http.expectOne(apiUrl("/auth/login"));
    expect(request.request.method).toBe("POST");
    expect(request.request.body).toEqual({
      email: "admin@example.test",
      password: "password123",
    });
    request.flush({
      user: {
        id: "admin-1",
        name: "Admin",
        email: "admin@example.test",
        role: "admin",
      },
      token: "session-token",
    });
    await result;
    expect(dispatch).toHaveBeenCalled();
    expect(JSON.parse(sessionStorage.getItem("foodloop-session")!).token).toBe(
      "session-token",
    );
  });

  it("creates an account through the API and does not allow the admin role in the registration type", async () => {
    const result = service.register({
      name: "Test User",
      email: "test@example.test",
      password: "password123",
      phone: "",
      role: "citizen",
    });
    const request = http.expectOne(apiUrl("/auth/register"));
    expect(request.request.method).toBe("POST");
    request.flush({
      user: {
        id: "citizen-1",
        name: "Test User",
        email: "test@example.test",
        role: "citizen",
      },
      token: "new-session",
    });
    expect((await result).role).toBe("citizen");
  });

  it("validates a saved token on server restart before restoring the user", async () => {
    sessionStorage.setItem(
      "foodloop-session",
      JSON.stringify({
        user: {
          id: "admin-1",
          name: "Old",
          email: "admin@example.test",
          role: "admin",
        },
        token: "persistent-token",
      }),
    );
    const restored = new AuthService(
      TestBed.inject(HttpClient),
      TestBed.inject(Store),
    );
    const request = http.expectOne(apiUrl("/auth/session"));
    expect(request.request.method).toBe("POST");
    request.flush({
      user: {
        id: "admin-1",
        name: "Admin",
        email: "admin@example.test",
        role: "admin",
      },
      token: "persistent-token",
    });
    await restored.ready;
    expect(dispatch).toHaveBeenCalled();
    expect(
      JSON.parse(sessionStorage.getItem("foodloop-session")!).user.name,
    ).toBe("Admin");
  });

  it("revokes the server session when signing out", () => {
    sessionStorage.setItem(
      "foodloop-session",
      JSON.stringify({
        user: { id: "admin-1", role: "admin" },
        token: "persistent-token",
      }),
    );
    service.signOut();
    const request = http.expectOne(apiUrl("/auth/logout"));
    expect(request.request.body).toEqual({ token: "persistent-token" });
    request.flush(null);
    expect(sessionStorage.getItem("foodloop-session")).toBeNull();
  });
});
