import { Injectable, inject } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { catchError, exhaustMap, from, map, of, switchMap } from "rxjs";
import * as A from "./foodloop.actions";
import { OpenFoodFactsService } from "../services/open-food-facts.service";
import { SimulationService } from "../services/simulation.service";
@Injectable()
export class FoodLoopEffects {
  private actions$ = inject(Actions);
  private foodApi = inject(OpenFoodFactsService);
  private simulation = inject(SimulationService);
  searchProducts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(A.searchProducts),
      switchMap(({ query }) =>
        this.foodApi.search(query).pipe(
          map((products) => A.searchProductsSuccess({ products })),
          catchError((error) =>
            of(
              A.searchProductsFailure({ error: error.message ?? "Erreur API" }),
            ),
          ),
        ),
      ),
    ),
  );
  runSimulation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(A.simulationStarted),
      exhaustMap(() =>
        from(this.simulation.run()).pipe(
          catchError((error) =>
            of(
              A.simulationFailed({
                error:
                  error instanceof Error
                    ? error.message
                    : "La simulation a échoué.",
                at: new Date().toISOString(),
              }),
            ),
          ),
        ),
      ),
    ),
  );
}
