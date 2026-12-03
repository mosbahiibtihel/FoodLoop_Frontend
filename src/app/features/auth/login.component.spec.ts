import { FormBuilder } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { AuthService } from "../../core/services/auth.service";
import { LoginComponent } from "./login.component";

describe("LoginComponent", () => {
  let component: LoginComponent;
  let auth: jasmine.SpyObj<AuthService>;
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    auth = jasmine.createSpyObj<AuthService>("AuthService", ["signIn"]);
    router = jasmine.createSpyObj<Router>("Router", ["navigateByUrl"]);
    router.navigateByUrl.and.resolveTo(true);
    const route = {
      snapshot: { queryParamMap: { get: () => "/listings/listing-1" } },
    } as unknown as ActivatedRoute;
    component = new LoginComponent(new FormBuilder(), auth, router, route);
  });

  it("requires a password of at least eight characters", () => {
    component.form.patchValue({
      email: "amira@example.test",
      password: "short",
    });
    expect(component.form.controls.password.hasError("minlength")).toBeTrue();
    expect(component.form.invalid).toBeTrue();
  });

  it("checks credentials on the API and returns to the requested route", async () => {
    component.form.patchValue({
      email: "amira@example.test",
      password: "demo-pass-123",
    });
    await component.submit();

    expect(auth.signIn).toHaveBeenCalledWith(
      "amira@example.test",
      "demo-pass-123",
    );
    expect(router.navigateByUrl).toHaveBeenCalledWith("/listings/listing-1");
  });
});
