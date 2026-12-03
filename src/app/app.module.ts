import { NgModule } from "@angular/core";
import { BrowserModule } from "@angular/platform-browser";
import { HttpClientModule, HTTP_INTERCEPTORS } from "@angular/common/http";
import { BrowserAnimationsModule } from "@angular/platform-browser/animations";
import { StoreModule } from "@ngrx/store";
import { EffectsModule } from "@ngrx/effects";
import { StoreDevtoolsModule } from "@ngrx/store-devtools";
import { ToastrModule } from "ngx-toastr";
import { NgxMaskDirective, provideNgxMask } from "ngx-mask";
import { AppComponent } from "./app.component";
import { AppRoutingModule } from "./app-routing.module";
import { SharedModule } from "./shared/shared.module";
import { foodLoopReducer } from "./core/store/foodloop.reducer";
import { FoodLoopEffects } from "./core/store/foodloop.effects";
import { ErrorInterceptor } from "./core/interceptors/error.interceptor";
import { LoadingInterceptor } from "./core/interceptors/loading.interceptor";
import { AuthTokenInterceptor } from "./core/interceptors/auth-token.interceptor";
@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    HttpClientModule,
    BrowserAnimationsModule,
    NgxMaskDirective,
    AppRoutingModule,
    SharedModule,
    StoreModule.forRoot({ foodloop: foodLoopReducer }),
    EffectsModule.forRoot([FoodLoopEffects]),
    StoreDevtoolsModule.instrument({ maxAge: 25, logOnly: false }),
    ToastrModule.forRoot({
      timeOut: 3000,
      positionClass: "toast-bottom-right",
      preventDuplicates: true,
    }),
  ],
  providers: [
    provideNgxMask(),
    { provide: HTTP_INTERCEPTORS, useClass: AuthTokenInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: LoadingInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: ErrorInterceptor, multi: true },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
