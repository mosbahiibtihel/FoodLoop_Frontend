import { apiUrl } from "../config/api.config";
import { HttpRequest, HttpHandler } from "@angular/common/http";
import { EMPTY } from "rxjs";
import { AuthTokenInterceptor } from "./auth-token.interceptor";

describe("AuthTokenInterceptor", () => {
  afterEach(() => sessionStorage.removeItem("foodloop-session"));

  it("adds the server-issued token to protected API requests", () => {
    sessionStorage.setItem(
      "foodloop-session",
      JSON.stringify({ token: "signed-session-token" }),
    );
    const request = new HttpRequest("GET", apiUrl("/users"));
    const handle = jasmine.createSpy().and.returnValue(EMPTY);
    const next = { handle } as unknown as HttpHandler;
    new AuthTokenInterceptor().intercept(request, next).subscribe();
    const forwarded = handle.calls.mostRecent().args[0] as HttpRequest<unknown>;
    expect(forwarded.headers.get("Authorization")).toBe(
      "Bearer signed-session-token",
    );
  });

  it("does not attach a token when no session exists", () => {
    sessionStorage.removeItem("foodloop-session");
    const request = new HttpRequest("GET", apiUrl("/listings"));
    const handle = jasmine.createSpy().and.returnValue(EMPTY);
    const next = { handle } as unknown as HttpHandler;
    new AuthTokenInterceptor().intercept(request, next).subscribe();
    const forwarded = handle.calls.mostRecent().args[0] as HttpRequest<unknown>;
    expect(forwarded.headers.has("Authorization")).toBeFalse();
  });
});
