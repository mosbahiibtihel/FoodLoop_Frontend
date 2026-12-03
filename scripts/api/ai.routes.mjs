export function registerAiRoutes(server, dependencies) {
  const sendError = dependencies.sendError;

  server.post("/ai/analyze", async (req, res) => {
    const endpoint = process.env["FOODLOOP_AI_ENDPOINT"];
    const apiKey = process.env["FOODLOOP_AI_API_KEY"];
    const model = process.env["FOODLOOP_AI_MODEL"];
    if (!endpoint || !apiKey || !model)
      return sendError(
        res,
        503,
        "Copilot IA non configuré : définissez FOODLOOP_AI_ENDPOINT, FOODLOOP_AI_MODEL et FOODLOOP_AI_API_KEY sur le serveur.",
      );
    if (!req.body?.facts || typeof req.body.facts !== "object")
      return sendError(res, 400, "Les indicateurs agrégés sont requis.");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.2,
          messages: [
            {
              role: "system",
              content:
                "Tu es FoodLoop Rescue Copilot. Réponds en français, en 120 mots maximum. Base chaque constat uniquement sur les indicateurs fournis. N’invente jamais de chiffres, de proximité GPS ou d’associations. Donne une action réalisable et cite ses preuves.",
            },
            {
              role: "user",
              content: JSON.stringify(req.body.facts).slice(0, 12000),
            },
          ],
          max_tokens: 320,
        }),
        signal: AbortSignal.timeout(90_000),
      });
      if (!response.ok) {
        const providerError = await response.json().catch(() => ({}));
        const code = String(
          providerError?.error?.code ?? providerError?.error?.type ?? "",
        ).toLowerCase();
        const description = String(
          providerError?.error?.message ?? "",
        ).toLowerCase();
        if (response.status === 429) {
          const quotaFailure =
            /quota|credit|billing|spend|usage_limit|insufficient_quota/.test(
              `${code} ${description}`,
            );
          const message = quotaFailure
            ? "Le quota ou le crédit API est épuisé, ou une limite de dépense est atteinte. Vérifiez la facturation, le solde et les plafonds du projet chez le fournisseur."
            : "La limite temporaire de requêtes ou de tokens du fournisseur IA est atteinte. Attendez un peu avant de réessayer et vérifiez les limites du modèle.";
          return sendError(res, 429, message);
        }
        if (response.status === 401 || response.status === 403)
          return sendError(
            res,
            502,
            "Le fournisseur IA refuse la clé ou les permissions de ce projet. Vérifiez la clé API et son organisation.",
          );
        if (response.status === 404)
          return sendError(
            res,
            502,
            "Le modèle ou l’URL du fournisseur IA est introuvable. Vérifiez FOODLOOP_AI_ENDPOINT et FOODLOOP_AI_MODEL.",
          );
        return sendError(
          res,
          502,
          `Le fournisseur IA a répondu HTTP ${response.status}.`,
        );
      }
      const completion = await response.json();
      const text = completion?.choices?.[0]?.message?.content;
      if (typeof text !== "string" || !text.trim())
        return sendError(
          res,
          502,
          "Le fournisseur IA n’a pas retourné d’analyse.",
        );
      res.json({
        text: text.trim(),
        model,
        generatedAt: new Date().toISOString(),
      });
    } catch {
      sendError(
        res,
        502,
        "Le fournisseur IA est injoignable ou a dépassé le délai.",
      );
    }
  });
}
