import { Injectable } from "@angular/core";
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from "@angular/common/http";
import { Observable } from "rxjs";

@Injectable()
export class AuthTokenInterceptor implements HttpInterceptor {
  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler,
  ): Observable<HttpEvent<unknown>> {
    if (typeof sessionStorage === "undefined") return next.handle(request);
    try {
      const token = JSON.parse(
        sessionStorage.getItem("foodloop-session") ?? "null",
      )?.token as string | undefined;
      return next.handle(
        token
          ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
          : request,
      );
    } catch {
      return next.handle(request);
    }
  }
}
