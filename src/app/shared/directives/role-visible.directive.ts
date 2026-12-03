import { Directive, Input, TemplateRef, ViewContainerRef } from "@angular/core";
import { Store } from "@ngrx/store";
import { selectUser } from "../../core/store/foodloop.selectors";
@Directive({ selector: "[appRoleVisible]" })
export class RoleVisibleDirective {
  private allowed = false;
  private role?: string;
  constructor(
    private tpl: TemplateRef<unknown>,
    private view: ViewContainerRef,
    store: Store,
  ) {
    store.select(selectUser).subscribe((user) => {
      this.allowed = !!user && (!this.role || this.role === user.role);
      this.render();
    });
  }
  @Input() set appRoleVisible(role: string) {
    this.role = role;
    this.render();
  }
  private render() {
    this.view.clear();
    if (this.allowed) this.view.createEmbeddedView(this.tpl);
  }
}
