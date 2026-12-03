import { Injectable, signal } from "@angular/core";
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from "@angular/common/http";
import { Observable, finalize } from "rxjs";
@Injectable()
export class LoadingInterceptor implements HttpInterceptor {
  readonly activeRequests = signal(0);
  intercept(
    req: HttpRequest<unknown>,
    next: HttpHandler,
  ): Observable<HttpEvent<unknown>> {
    this.activeRequests.update((n) => n + 1);
    return next
      .handle(req)
      .pipe(
        finalize(() => this.activeRequests.update((n) => Math.max(0, n - 1))),
      );
  }
}
