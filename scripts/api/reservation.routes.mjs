export function registerReservationRoutes(server, router, dependencies) {
  const crypto = dependencies.crypto;
  const sendError = dependencies.sendError;

  server.post("/reservations", async (req, res) => {
    const listingId = String(req.body?.listingId ?? "");
    const quantity = Number(req.body?.quantity);
    const listing = router.db.get("listings").find({ id: listingId }).value();
    const buyer = router.db
      .get("users")
      .find({ id: req.body?.citizenId })
      .value();
    if (!listing || !buyer)
      return sendError(res, 404, "Offre ou compte introuvable.");
    if (!["citizen", "association"].includes(buyer.role))
      return sendError(
        res,
        403,
        "Seuls un citoyen ou une association peuvent être réservés.",
      );
    if (req.foodLoopActor.role !== "admin" && buyer.id !== req.foodLoopActor.id)
      return sendError(
        res,
        403,
        "La commande doit être faite avec votre compte connecté.",
      );
    if (
      listing.status !== "available" ||
      new Date(listing.expiryDate).getTime() <= Date.now()
    )
      return sendError(res, 409, "Cette offre n’est plus disponible.");
    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > listing.availableQuantity
    )
      return sendError(res, 409, "Quantité indisponible. Actualisez le stock.");
    const pickupName = String(req.body?.pickupName ?? buyer.name).trim();
    const pickupPhone = String(
      req.body?.pickupPhone ?? buyer.phone ?? "",
    ).trim();
    const pickupTime = String(req.body?.pickupTime ?? listing.pickupStartTime);
    if (pickupName.length < 2 || !/^\+?[0-9\s-]{8,16}$/.test(pickupPhone))
      return sendError(res, 400, "Nom de retrait ou téléphone invalide.");
    if (
      pickupTime < listing.pickupStartTime ||
      pickupTime > listing.pickupEndTime
    )
      return sendError(res, 400, "Heure hors du créneau de retrait.");
    const id = String(req.body?.id ?? `res-${crypto.randomUUID()}`);
    if (router.db.get("reservations").find({ id }).value())
      return sendError(res, 409, "Identifiant de réservation déjà utilisé.");
    const reservation = {
      id,
      listingId,
      listingTitle: listing.title,
      merchantId: listing.merchantId,
      citizenId: buyer.id,
      citizenName: buyer.name,
      quantity,
      totalPrice: Math.round(quantity * listing.priceReduced * 100) / 100,
      pickupName,
      pickupPhone,
      pickupTime,
      status: "pending",
      requestedAt: new Date().toISOString(),
    };
    const remaining = listing.availableQuantity - quantity;
    const notification = {
      id: `n-${crypto.randomUUID()}`,
      userId: listing.merchantId,
      type: "reservation",
      message: `${buyer.name} a réservé ${quantity} × ${listing.title}. Retrait prévu à ${pickupTime}.`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    router.db
      .get("listings")
      .find({ id: listingId })
      .assign({
        availableQuantity: remaining,
        status: remaining ? "available" : "reserved",
      })
      .value();
    router.db.get("reservations").push(reservation).value();
    router.db.get("notifications").push(notification).write();
    res.status(201).json(reservation);
  });

  server.patch("/reservations/:id", (req, res) => {
    const id = decodeURIComponent(req.params.id);
    const reservation = router.db.get("reservations").find({ id }).value();
    if (!reservation) return sendError(res, 404, "Réservation introuvable.");
    const status = req.body?.status;
    const transitions = {
      pending: ["confirmed", "rejected", "cancelled"],
      confirmed: ["completed"],
      rejected: [],
      cancelled: [],
      completed: [],
    };
    if (!transitions[reservation.status]?.includes(status))
      return sendError(res, 409, "Transition de réservation interdite.");
    const listing = router.db
      .get("listings")
      .find({ id: reservation.listingId })
      .value();
    const restoreStock = ["rejected", "cancelled"].includes(status);
    if (restoreStock && listing) {
      const quantity = Math.min(
        listing.initialQuantity,
        listing.availableQuantity + reservation.quantity,
      );
      const expired = new Date(listing.expiryDate).getTime() <= Date.now();
      router.db
        .get("listings")
        .find({ id: listing.id })
        .assign({
          availableQuantity: quantity,
          status: expired ? "expired" : quantity ? "available" : "reserved",
        })
        .value();
    }
    router.db.get("reservations").find({ id }).assign({ status }).value();
    if (listing)
      router.db
        .get("notifications")
        .push({
          id: `n-${crypto.randomUUID()}`,
          userId: reservation.citizenId,
          type: "reservation",
          message: `Votre réservation de ${reservation.listingTitle} est maintenant ${status}.`,
          read: false,
          createdAt: new Date().toISOString(),
        })
        .value();
    router.db.write();
    res.json(router.db.get("reservations").find({ id }).value());
  });
}
