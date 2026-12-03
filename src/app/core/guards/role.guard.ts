import { Injectable } from "@angular/core";
import { ActivatedRouteSnapshot, CanActivate, Router } from "@angular/router";
import { Store } from "@ngrx/store";
import { Observable, from, map, switchMap, take } from "rxjs";
import { AuthService } from "../services/auth.service";
import { selectUser } from "../store/foodloop.selectors";

@Injectable({ providedIn: "root" })
export class RoleGuard implements CanActivate {
  constructor(
    private store: Store,
    private router: Router,
    private auth: AuthService,
  ) {}
  canActivate(route: ActivatedRouteSnapshot): Observable<boolean> {
    const roles = route.data["roles"] as string[];
    return from(this.auth.ready).pipe(
      switchMap(() =>
        this.store.select(selectUser).pipe(
          take(1),
          map((user) => {
            const allowed = !!user && roles.includes(user.role);
            if (!allowed)
              void this.router.navigate([user ? "/dashboard" : "/login"]);
            return allowed;
          }),
        ),
      ),
    );
  }
}
