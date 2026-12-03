import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { demoCityCoordinates } from "./tunisia-geo.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const databasePath = path.join(root, "db.json");
const database = JSON.parse(fs.readFileSync(databasePath, "utf8"));
let updated = 0;

for (const restaurant of database.restaurants ?? []) {
  if (
    Number.isFinite(restaurant.latitude) &&
    Number.isFinite(restaurant.longitude)
  )
    continue;
  Object.assign(
    restaurant,
    demoCityCoordinates(restaurant.city, restaurant.id),
  );
  updated += 1;
}

fs.writeFileSync(
  databasePath,
  `${JSON.stringify(database, null, 2)}\n`,
  "utf8",
);
console.log(
  `Added approximate city-center coordinates to ${updated} restaurant(s).`,
);
