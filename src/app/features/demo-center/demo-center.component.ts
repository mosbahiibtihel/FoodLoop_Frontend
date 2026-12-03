import { Component } from "@angular/core";
import { Store } from "@ngrx/store";
import { SimulationState } from "../../core/models/impact.models";
import { simulationStarted } from "../../core/store/foodloop.actions";
import { selectSimulation } from "../../core/store/foodloop.selectors";

@Component({
  selector: "app-demo-center",
  templateUrl: "./demo-center.component.html",
})
export class DemoCenterComponent {
  readonly simulation$ = this.store.select(selectSimulation);
  constructor(private store: Store) {}
  start(): void {
    this.store.dispatch(simulationStarted({ at: new Date().toISOString() }));
  }
  phaseLabel(phase: SimulationState["phase"] | undefined): string {
    return phase === "running"
      ? "Simulation en cours"
      : phase === "completed"
        ? "Scénario terminé"
        : phase === "failed"
          ? "Scénario interrompu"
          : "Prêt à démarrer";
  }
}
