import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dbPath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "db.json",
);
const database = JSON.parse(fs.readFileSync(dbPath, "utf8"));
const restaurantsWithActiveOffer = new Set(
  database.listings
    .filter((item) => item.availableQuantity > 0 && item.restaurantId)
    .map((item) => item.restaurantId)
    .filter((id) =>
      database.listings.some(
        (item) =>
          item.restaurantId === id &&
          item.availableQuantity > 0 &&
          new Date(item.expiryDate).getTime() > Date.now(),
      ),
    ),
);
const refreshed = new Set();
const expiry = new Date(Date.now() + 24 * 60 * 60_000).toISOString();
for (const listing of database.listings) {
  if (
    !listing.restaurantId ||
    listing.availableQuantity < 1 ||
    restaurantsWithActiveOffer.has(listing.restaurantId) ||
    refreshed.has(listing.restaurantId)
  )
    continue;
  listing.expiryDate = expiry;
  listing.status = "available";
  listing.description = `${listing.description} Offre de démonstration réactivée pour la journée.`;
  refreshed.add(listing.restaurantId);
}
fs.writeFileSync(dbPath, `${JSON.stringify(database, null, 2)}\n`);
console.log(
  `Refreshed ${refreshed.size} expired demo offers with stock; each stays available for 24 hours.`,
);
