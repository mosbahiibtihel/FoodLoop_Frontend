import {
  Directive,
  ElementRef,
  Input,
  OnChanges,
  Renderer2,
} from "@angular/core";
@Directive({ selector: "[appHighlightExpiry]" })
export class HighlightExpiryDirective implements OnChanges {
  @Input() appHighlightExpiry?: string;
  constructor(
    private el: ElementRef,
    private renderer: Renderer2,
  ) {}
  ngOnChanges(): void {
    if (!this.appHighlightExpiry) return;
    const days =
      (new Date(this.appHighlightExpiry).getTime() - Date.now()) / 86400000;
    if (days >= 0 && days <= 1) {
      this.renderer.setStyle(
        this.el.nativeElement,
        "border-left",
        "4px solid #E76F51",
      );
      this.renderer.setAttribute(
        this.el.nativeElement,
        "title",
        "Expire bientôt",
      );
    }
  }
}
