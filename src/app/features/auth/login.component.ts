import { Component } from "@angular/core";
import { FormBuilder, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { AuthService } from "../../core/services/auth.service";

@Component({
  selector: "app-login",
  templateUrl: "./login.component.html",
})
export class LoginComponent {
  readonly form = this.fb.group({
    email: ["", [Validators.required, Validators.email]],
    password: ["", [Validators.required, Validators.minLength(8)]],
  });
  loading = false;
  error = "";

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute,
  ) {}

  async submit(): Promise<void> {
    this.error = "";
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    try {
      await this.auth.signIn(
        this.form.controls.email.value!,
        this.form.controls.password.value!,
      );
      const requested = this.route.snapshot.queryParamMap.get("returnUrl");
      const destination =
        requested?.startsWith("/") && !requested.startsWith("//")
          ? requested
          : "/dashboard";
      await this.router.navigateByUrl(destination);
    } catch (error) {
      this.error =
        (error as { error?: { message?: string } })?.error?.message ??
        "Connexion impossible. Vérifiez le serveur ou vos identifiants.";
    } finally {
      this.loading = false;
    }
  }
}
