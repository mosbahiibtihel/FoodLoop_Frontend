import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dbPath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "db.json",
);
const database = JSON.parse(fs.readFileSync(dbPath, "utf8"));
const demoPassword = "FoodLoop2026!";

const scrypt = (password, salt) =>
  new Promise((resolve, reject) =>
    crypto.scrypt(password, salt, 64, { N: 16384 }, (error, key) =>
      error ? reject(error) : resolve(key),
    ),
  );

for (const id of [
  "user-admin",
  "user-merchant",
  "user-citizen",
  "user-association",
]) {
  const user = database.users.find((candidate) => candidate.id === id);
  if (!user) continue;
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = await scrypt(demoPassword, salt);
  user.passwordHash = `scrypt$${salt}$${hash.toString("hex")}`;
}

fs.writeFileSync(dbPath, `${JSON.stringify(database, null, 2)}\n`);
console.log(
  "Demo accounts configured. Their shared demo password is FoodLoop2026!.",
);
