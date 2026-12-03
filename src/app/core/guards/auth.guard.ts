import { Injectable } from "@angular/core";
import { CanActivate, Router } from "@angular/router";
import { Store } from "@ngrx/store";
import { Observable, from, map, switchMap, take } from "rxjs";
import { AuthService } from "../services/auth.service";
import { selectUser } from "../store/foodloop.selectors";

@Injectable({ providedIn: "root" })
export class AuthGuard implements CanActivate {
  constructor(
    private store: Store,
    private router: Router,
    private auth: AuthService,
  ) {}
  canActivate(): Observable<boolean> {
    return from(this.auth.ready).pipe(
      switchMap(() =>
        this.store.select(selectUser).pipe(
          take(1),
          map((user) => {
            if (!user) void this.router.navigate(["/login"]);
            return !!user;
          }),
        ),
      ),
    );
  }
}
