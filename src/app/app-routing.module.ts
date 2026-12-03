import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { AuthGuard } from "./core/guards/auth.guard";
import { RoleGuard } from "./core/guards/role.guard";
const routes: Routes = [
  {
    path: "",
    loadChildren: () =>
      import("./features/home/home.module").then((m) => m.HomeModule),
  },
  {
    path: "login",
    loadChildren: () =>
      import("./features/auth/auth.module").then((m) => m.AuthModule),
  },
  {
    path: "listings",
    loadChildren: () =>
      import("./features/listings/listings.module").then(
        (m) => m.ListingsModule,
      ),
  },
  {
    path: "restaurants",
    loadChildren: () =>
      import("./features/restaurants/restaurants.module").then(
        (m) => m.RestaurantsModule,
      ),
  },
  {
    path: "map",
    loadChildren: () =>
      import("./features/restaurant-map/restaurant-map.module").then(
        (m) => m.RestaurantMapModule,
      ),
  },
  {
    path: "register",
    loadChildren: () =>
      import("./features/auth/register.module").then((m) => m.RegisterModule),
  },
  {
    path: "dashboard",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("./features/dashboard/dashboard.module").then(
        (m) => m.DashboardModule,
      ),
  },
  {
    path: "reservations",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("./features/reservations/reservations.module").then(
        (m) => m.ReservationsModule,
      ),
  },
  {
    path: "profile",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("./features/profile/profile.module").then((m) => m.ProfileModule),
  },
  {
    path: "admin",
    canActivate: [RoleGuard],
    data: { roles: ["admin"] },
    loadChildren: () =>
      import("./features/admin/admin.module").then((m) => m.AdminModule),
  },
  {
    path: "demo-center",
    canActivate: [RoleGuard],
    data: { roles: ["admin"] },
    loadChildren: () =>
      import("./features/demo-center/demo-center.module").then(
        (m) => m.DemoCenterModule,
      ),
  },
  {
    path: "**",
    loadChildren: () =>
      import("./features/not-found/not-found.module").then(
        (m) => m.NotFoundModule,
      ),
  },
];
@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      initialNavigation: "enabledBlocking",
      scrollPositionRestoration: "enabled",
    }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}
