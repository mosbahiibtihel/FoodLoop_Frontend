import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import jsonServer from "json-server";
import { registerAuthRoutes } from "./api/auth.routes.mjs";
import { registerAuthorizationMiddleware } from "./api/authorization.middleware.mjs";
import { registerReservationRoutes } from "./api/reservation.routes.mjs";
import { registerAiRoutes } from "./api/ai.routes.mjs";
import { registerUserRoutes } from "./api/user.routes.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const server = jsonServer.create();
const router = jsonServer.router(path.join(root, "db.json"));
const middlewares = jsonServer.defaults({ cors: true });
const PASSWORD_COST = 16384;
if (!router.db.get("sessions").value()) router.db.set("sessions", []).write();

const hashPassword = async (password) => {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = await scrypt(password, salt);
  return `scrypt$${salt}$${hash.toString("hex")}`;
};
const scrypt = (password, salt) =>
  new Promise((resolve, reject) =>
    crypto.scrypt(password, salt, 64, { N: PASSWORD_COST }, (error, derived) =>
      error ? reject(error) : resolve(derived),
    ),
  );
const matchesPassword = async (password, stored) => {
  const [algorithm, salt, expectedHex] = String(stored ?? "").split("$");
  if (algorithm !== "scrypt" || !salt || !expectedHex) return false;
  const expected = Buffer.from(expectedHex, "hex");
  const actual = await scrypt(password, salt);
  return (
    expected.length === actual.length &&
    crypto.timingSafeEqual(expected, actual)
  );
};
const publicUser = ({ passwordHash, ...user }) => user;
const normalizeEmail = (email) =>
  String(email ?? "")
    .trim()
    .toLocaleLowerCase("fr");
const validPassword = (password) =>
  typeof password === "string" &&
  password.length >= 8 &&
  password.length <= 128;
const sendError = (res, status, message) =>
  res.status(status).json({ message });
const issueSession = async (user) => {
  const token = crypto.randomBytes(32).toString("hex");
  await router.db
    .get("sessions")
    .push({
      token,
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60_000).toISOString(),
    })
    .write();
  return token;
};

server.use(middlewares);
server.use(jsonServer.bodyParser);

const authDependencies = {
  crypto,
  hashPassword,
  matchesPassword,
  publicUser,
  normalizeEmail,
  validPassword,
  issueSession,
  sendError,
};
const userDependencies = {
  hashPassword,
  normalizeEmail,
  validPassword,
  publicUser,
  sendError,
};

registerAuthRoutes(server, router, authDependencies);
registerAuthorizationMiddleware(server, router, { sendError });
registerReservationRoutes(server, router, { crypto, sendError });
registerAiRoutes(server, { sendError });
registerUserRoutes(server, router, userDependencies);
server.use(router);

const port = Number(process.env["API_PORT"] || 3000);
server.listen(port, "0.0.0.0", () =>
  console.log(`FoodLoop API + auth running on http://localhost:${port}`),
);
