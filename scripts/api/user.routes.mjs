export function registerUserRoutes(server, router, dependencies) {
  const hashPassword = dependencies.hashPassword;
  const normalizeEmail = dependencies.normalizeEmail;
  const validPassword = dependencies.validPassword;
  const publicUser = dependencies.publicUser;
  const sendError = dependencies.sendError;

  // User CRUD stays usable in the admin editor without exposing or deleting password hashes.
  server.use(async (req, res, next) => {
    const userItem = /^\/users\/([^/]+)$/.exec(req.path);
    if (userItem && ["PUT", "PATCH"].includes(req.method)) {
      const id = decodeURIComponent(userItem[1]);
      const current = router.db.get("users").find({ id }).value();
      if (current && !req.body.passwordHash) {
        if (req.body.password !== undefined) {
          if (!validPassword(req.body.password))
            return sendError(
              res,
              400,
              "Le mot de passe doit contenir au moins 8 caractères.",
            );
          req.body.passwordHash = await hashPassword(req.body.password);
        } else req.body.passwordHash = current.passwordHash;
      }
      delete req.body.password;
    }
    if (req.method === "POST" && req.path === "/users") {
      if (!validPassword(req.body.password))
        return sendError(
          res,
          400,
          "Un mot de passe de huit caractères minimum est requis.",
        );
      if (
        router.db
          .get("users")
          .value()
          .some(
            (user) =>
              normalizeEmail(user.email) === normalizeEmail(req.body.email),
          )
      )
        return sendError(
          res,
          409,
          "Cette adresse email possède déjà un compte.",
        );
      req.body.passwordHash = await hashPassword(req.body.password);
      delete req.body.password;
    }
    next();
  });

  router.render = (req, res) => {
    const hideHash = (user) =>
      Array.isArray(user) ? user.map(publicUser) : publicUser(user);
    if (req.path === "/users" || req.path.startsWith("/users/"))
      res.json(hideHash(res.locals.data));
    else res.json(res.locals.data);
  };
}
