export function registerAuthorizationMiddleware(server, router, dependencies) {
  const sendError = dependencies.sendError;

  // Gate data mutations with the server-issued session and actor role.
  server.use((req, res, next) => {
    const collection = req.path.split("/").filter(Boolean)[0];
    const writes = ["POST", "PUT", "PATCH", "DELETE"].includes(req.method);
    if (collection === "sessions")
      return sendError(res, 404, "Ressource introuvable.");
    const protectedRequest =
      collection === "users" ||
      collection === "ai" ||
      (writes &&
        [
          "restaurants",
          "listings",
          "reservations",
          "reviews",
          "notifications",
        ].includes(collection));
    if (!protectedRequest) return next();
    const token = /^Bearer\s+(.+)$/i.exec(req.get("authorization") ?? "")?.[1];
    const session = token && router.db.get("sessions").find({ token }).value();
    if (!session || new Date(session.expiresAt).getTime() <= Date.now())
      return sendError(res, 401, "Connexion requise ou session expirée.");
    const actor = router.db.get("users").find({ id: session.userId }).value();
    if (!actor) return sendError(res, 401, "Compte introuvable.");
    req.foodLoopActor = actor;

    if (collection === "users" && writes && actor.role !== "admin")
      return sendError(res, 403, "Accès réservé à l’administration.");
    if (collection === "ai") return next();
    if (
      writes &&
      collection === "restaurants" &&
      !["admin", "merchant"].includes(actor.role)
    )
      return sendError(res, 403, "Action réservée aux commerces.");
    if (
      writes &&
      collection === "listings" &&
      !["admin", "merchant"].includes(actor.role)
    )
      return sendError(res, 403, "Action réservée aux commerces.");
    if (writes && collection === "listings" && actor.role === "merchant") {
      const id = decodeURIComponent(req.path.split("/")[2] ?? "");
      const existing = id && router.db.get("listings").find({ id }).value();
      if (req.method === "POST" && req.body?.merchantId !== actor.id)
        return sendError(
          res,
          403,
          "Une annonce doit appartenir au commerçant connecté.",
        );
      if (
        req.method !== "POST" &&
        (!existing || existing.merchantId !== actor.id)
      )
        return sendError(res, 403, "Vous ne pouvez modifier que vos annonces.");
    }
    if (writes && collection === "reservations") {
      if (req.method === "POST") {
        if (!["admin", "citizen", "association"].includes(actor.role))
          return sendError(
            res,
            403,
            "Seuls les citoyens, associations et administrateurs peuvent réserver.",
          );
        if (actor.role !== "admin" && req.body?.citizenId !== actor.id)
          return sendError(
            res,
            403,
            "Vous ne pouvez créer une réservation qu’avec votre propre compte.",
          );
      } else {
        const id = decodeURIComponent(req.path.split("/")[2] ?? "");
        const reservation = router.db.get("reservations").find({ id }).value();
        if (!reservation)
          return sendError(res, 404, "Réservation introuvable.");
        const owner =
          actor.role === "admin" ||
          (actor.role === "merchant" && reservation.merchantId === actor.id) ||
          (["citizen", "association"].includes(actor.role) &&
            reservation.citizenId === actor.id &&
            req.body?.status === "cancelled");
        if (!owner)
          return sendError(
            res,
            403,
            "Vous ne pouvez pas modifier cette réservation.",
          );
      }
    }
    if (
      writes &&
      collection === "reviews" &&
      req.method === "POST" &&
      !["admin", "citizen", "association"].includes(actor.role)
    )
      return sendError(
        res,
        403,
        "Un avis est réservé au client après collecte.",
      );
    if (
      writes &&
      collection === "notifications" &&
      req.method === "POST" &&
      actor.role !== "admin"
    )
      return sendError(res, 403, "Action réservée à l’administration.");
    if (writes && collection === "notifications" && req.method !== "POST") {
      const id = decodeURIComponent(req.path.split("/")[2] ?? "");
      const notification = router.db.get("notifications").find({ id }).value();
      if (
        !notification ||
        (actor.role !== "admin" && notification.userId !== actor.id)
      )
        return sendError(
          res,
          403,
          "Vous ne pouvez modifier que vos notifications.",
        );
    }
    next();
  });
}
