import { apiUrl } from "../config/api.config";
import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { firstValueFrom } from "rxjs";

export interface ImpactAiResult {
  text: string;
  model: string;
  generatedAt: string;
}

@Injectable({ providedIn: "root" })
export class ImpactAiService {
  constructor(private http: HttpClient) {}

  analyze(facts: Record<string, unknown>): Promise<ImpactAiResult> {
    return firstValueFrom(
      this.http.post<ImpactAiResult>(apiUrl("/ai/analyze"), {
        facts,
      }),
    );
  }
}
