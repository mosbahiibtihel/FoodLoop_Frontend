import { Component } from "@angular/core";
import { FormBuilder, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import { AuthService } from "../../core/services/auth.service";
import { UserRole } from "../../core/models/foodloop.models";

@Component({
  selector: "app-register",
  templateUrl: "./register.component.html",
})
export class RegisterComponent {
  readonly form = this.fb.group({
    name: ["", [Validators.required, Validators.minLength(2)]],
    email: ["", [Validators.required, Validators.email]],
    password: ["", [Validators.required, Validators.minLength(8)]],
    phone: [""],
    role: ["citizen" as Exclude<UserRole, "admin">, Validators.required],
  });
  loading = false;
  error = "";

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
  ) {}

  async submit(): Promise<void> {
    this.error = "";
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    try {
      const value = this.form.getRawValue();
      await this.auth.register({
        name: value.name!,
        email: value.email!,
        password: value.password!,
        phone: value.phone ?? "",
        role: value.role!,
      });
      await this.router.navigate(["/dashboard"]);
    } catch (error) {
      this.error =
        (error as { error?: { message?: string } })?.error?.message ??
        "Inscription impossible. Vérifiez le serveur.";
    } finally {
      this.loading = false;
    }
  }
}
