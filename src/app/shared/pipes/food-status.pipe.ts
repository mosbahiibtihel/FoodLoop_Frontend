import { Pipe, PipeTransform } from "@angular/core";
@Pipe({ name: "foodStatus" })
export class FoodStatusPipe implements PipeTransform {
  transform(value: string): string {
    const labels: Record<string, string> = {
      available: "Disponible",
      reserved: "Réservé",
      expired: "Expiré",
      pending: "En attente",
      confirmed: "Confirmée",
      rejected: "Refusée",
      cancelled: "Annulée",
      completed: "Terminée",
    };
    return labels[value] ?? value;
  }
}
