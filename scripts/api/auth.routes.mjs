export function registerAuthRoutes(server, router, dependencies) {
  const crypto = dependencies.crypto;
  const hashPassword = dependencies.hashPassword;
  const matchesPassword = dependencies.matchesPassword;
  const publicUser = dependencies.publicUser;
  const normalizeEmail = dependencies.normalizeEmail;
  const validPassword = dependencies.validPassword;
  const issueSession = dependencies.issueSession;
  const sendError = dependencies.sendError;

  server.post("/auth/login", async (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const password = req.body?.password;
    if (!email || !validPassword(password))
      return sendError(res, 400, "Email ou mot de passe invalide.");
    const user = router.db
      .get("users")
      .find((item) => normalizeEmail(item.email) === email)
      .value();
    if (!user || !(await matchesPassword(password, user.passwordHash)))
      return sendError(res, 401, "Email ou mot de passe incorrect.");
    res.json({ user: publicUser(user), token: await issueSession(user) });
  });

  server.post("/auth/register", async (req, res) => {
    const { name, email: rawEmail, password, phone, role } = req.body ?? {};
    const email = normalizeEmail(rawEmail);
    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      !email.includes("@") ||
      !validPassword(password)
    ) {
      return sendError(
        res,
        400,
        "Nom, email ou mot de passe invalide (8 caractères minimum).",
      );
    }
    if (!["citizen", "merchant", "association"].includes(role))
      return sendError(res, 400, "Rôle de compte invalide.");
    if (
      router.db
        .get("users")
        .value()
        .some((item) => normalizeEmail(item.email) === email)
    )
      return sendError(res, 409, "Cette adresse email possède déjà un compte.");
    const user = {
      id: `user-${crypto.randomUUID()}`,
      name: name.trim(),
      email,
      role,
      phone: String(phone ?? "").trim(),
      passwordHash: await hashPassword(password),
    };
    await router.db.get("users").push(user).write();
    res
      .status(201)
      .json({ user: publicUser(user), token: await issueSession(user) });
  });

  server.post("/auth/session", (req, res) => {
    const session = router.db
      .get("sessions")
      .find({ token: req.body?.token })
      .value();
    if (!session || new Date(session.expiresAt).getTime() <= Date.now())
      return sendError(res, 401, "Session expirée. Reconnectez-vous.");
    const user = router.db.get("users").find({ id: session.userId }).value();
    if (!user)
      return sendError(res, 401, "Compte introuvable. Reconnectez-vous.");
    res.json({ user: publicUser(user), token: session.token });
  });

  server.post("/auth/logout", async (req, res) => {
    const token = req.body?.token;
    await router.db.get("sessions").remove({ token }).write();
    res.status(204).end();
  });
}
