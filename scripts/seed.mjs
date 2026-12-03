/**
 * FoodLoop demo database generator.
 * Creates realistic, clearly fictional Tunisian demo data matching the
 * Angular interfaces in src/app/core/models/foodloop.models.ts.
 * Run with: npm run seed
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { demoCityCoordinates } from "./tunisia-geo.mjs";

const SEED = 20261121;
let state = SEED;
function random() {
  state = (state * 1664525 + 1013904223) % 4294967296;
  return state / 4294967296;
}
function pick(items) {
  return items[Math.floor(random() * items.length)];
}
function int(min, max) {
  return Math.floor(random() * (max - min + 1)) + min;
}
function money(value) {
  return Math.round(value * 100) / 100;
}
function isoDay(offset, hour = 23, minute = 59) {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  d.setDate(d.getDate() + offset);
  return d.toISOString();
}

const locations = [
  {
    city: "Tunis",
    areas: [
      "Centre-ville",
      "La Marsa",
      "Le Bardo",
      "Lac 1",
      "Lac 2",
      "Mutuelleville",
      "Ariana",
      "Manar",
    ],
  },
  {
    city: "Sousse",
    areas: ["Sahloul", "Khezama", "Hammam Sousse", "Boujaafar", "Centre-ville"],
  },
  {
    city: "Sfax",
    areas: ["Centre-ville", "Sakiet Ezzit", "Route de Tunis", "Sfax Jadida"],
  },
  {
    city: "Monastir",
    areas: ["Centre-ville", "Moknine", "Ksar Hellal", "Skanes"],
  },
  { city: "Nabeul", areas: ["Nabeul", "Hammamet", "Dar Chaabane", "Korba"] },
  { city: "Mahdia", areas: ["Mahdia", "Ksour Essef", "Rejiche"] },
  { city: "Bizerte", areas: ["Centre-ville", "Menzel Jemil", "Corniche"] },
  { city: "Gabès", areas: ["Centre-ville", "Chatt Essalem"] },
  { city: "Kairouan", areas: ["Centre-ville", "Hajeb El Ayoun"] },
  { city: "Djerba", areas: ["Houmt Souk", "Midoun", "Djerba Marina"] },
];

const restaurantPrefixes = [
  "Dar",
  "Chez",
  "Le Jardin",
  "La Table",
  "Maison",
  "Les Délices",
  "Saveurs de",
  "Le Comptoir",
  "Ô",
  "Délice",
];
const restaurantNames = [
  "Carthage",
  "Medina",
  "Sidi Bou",
  "Jasmin",
  "Soleil",
  "Saf Saf",
  "Olive",
  "Cèdre",
  "Cap Bon",
  "Sahel",
  "Méditerranée",
  "Gourmand",
  "Misk",
  "Yasmine",
  "El Bahja",
  "Sultan",
  "Rimel",
  "Nawara",
  "Bambalouni",
  "Beldi",
];
const suffixes = [
  "Food",
  "Gourmet",
  "Restaurant",
  "Kitchen",
  "Café",
  "Express",
  "Délices",
  "",
];
const categoryData = [
  {
    key: "Boulangerie",
    names: [
      "Croissants pur beurre",
      "Pains au chocolat",
      "Mini baguettes",
      "Fricassés",
      "Petits pains au sésame",
      "Pain complet",
    ],
    base: [1.2, 2.8],
    images: [
      "photo-1509440159596-0249088772ff",
      "photo-1530610476181-d83430b64dcd",
    ],
  },
  {
    key: "Pâtisserie",
    names: [
      "Makroudh",
      "Baklawa",
      "Mille-feuilles",
      "Tartelettes aux fruits",
      "Kaak warka",
      "Assortiment de petits gâteaux",
    ],
    base: [2.5, 7],
    images: [
      "photo-1578985545062-69928b1d9587",
      "photo-1488477181946-6428a0291777",
    ],
  },
  {
    key: "Plats préparés",
    names: [
      "Couscous tunisien",
      "Riz djerbien",
      "Ojja merguez",
      "Mloukhia",
      "Lasagnes maison",
      "Gratin de pâtes",
    ],
    base: [8, 22],
    images: ["photo-1547592180-85f173990554", "photo-1546069901-ba9599a7e63c"],
  },
  {
    key: "Fast-food",
    names: [
      "Chapati",
      "Sandwich escalope",
      "Makloub",
      "Panini thon",
      "Sandwich chawarma",
      "Baguette farcie",
    ],
    base: [5, 15],
    images: [
      "photo-1568901346375-23c9450c58cd",
      "photo-1553909489-cd47e0ef937f",
    ],
  },
  {
    key: "Pizzeria",
    names: [
      "Pizza Margherita",
      "Pizza thon",
      "Pizza végétarienne",
      "Pizza quatre fromages",
      "Pizza pepperoni",
    ],
    base: [12, 25],
    images: [
      "photo-1571407970349-bc81e7e96d47",
      "photo-1513104890138-7c749659a591",
    ],
  },
  {
    key: "Fruits et légumes",
    names: [
      "Panier de fruits de saison",
      "Légumes pour couscous",
      "Tomates et poivrons",
      "Agrumes de saison",
      "Panier anti-gaspi du marché",
    ],
    base: [4, 18],
    images: [
      "photo-1540420773420-3366772f4999",
      "photo-1542838132-92c53300491e",
    ],
  },
  {
    key: "Épicerie",
    names: [
      "Panier de produits secs",
      "Dattes Deglet Nour",
      "Pâtes et conserves",
      "Produits d’épicerie variés",
    ],
    base: [5, 20],
    images: [
      "photo-1542838132-92c53300491e",
      "photo-1604719312566-8912e9c8a213",
    ],
  },
  {
    key: "Boissons",
    names: [
      "Jus d’orange frais",
      "Citronnade maison",
      "Smoothie de saison",
      "Eau et boissons fraîches",
    ],
    base: [2, 8],
    images: [
      "photo-1544145945-f90425340c7e",
      "photo-1513558161293-c883a6d6a8d4",
    ],
  },
];
const descriptions = [
  "Préparé le jour même avec des ingrédients frais. À récupérer pendant le créneau indiqué.",
  "Une sélection du jour proposée en quantité limitée pour éviter le gaspillage alimentaire.",
  "Produits encore parfaitement consommables, soigneusement emballés par le commerçant.",
  "Panier surprise composé selon les disponibilités de la journée. Bonne découverte !",
  "Invendus de fin de service conservés dans de bonnes conditions et prêts à être récupérés.",
];

const restaurants = Array.from({ length: 100 }, (_, index) => {
  const area = pick(locations);
  const category = pick(categoryData).key;
  const name =
    `${pick(restaurantPrefixes)} ${pick(restaurantNames)}${random() > 0.45 ? ` ${pick(suffixes)}` : ""}`
      .replace(/\s+/g, " ")
      .trim();
  return {
    id: `merchant-${String(index + 1).padStart(3, "0")}`,
    name,
    category,
    city: area.city,
    ...demoCityCoordinates(
      area.city,
      `merchant-${String(index + 1).padStart(3, "0")}`,
    ),
    address: `${int(1, 120)} ${pick(["avenue", "rue", "rue", "avenue"])} ${pick(["Habib Bourguiba", "de la Liberté", "Farhat Hached", "des Orangers", "Ibn Khaldoun"])}, ${pick(area.areas)}, ${area.city}`,
    phone: `+216 ${pick(["20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "50", "52", "53", "55", "58"])} ${int(100000, 999999)}`,
    rating: money(int(35, 50) / 10),
    reviewCount: int(8, 240),
    isActive: true,
    description: `Établissement fictif de démonstration spécialisé en ${category.toLowerCase()}, situé à ${area.city}.`,
    imageUrl: `https://images.unsplash.com/${pick(["photo-1555396273-367ea4eb4db5", "photo-1517248135467-4c7edcad34c4", "photo-1414235077428-338989a2e8c0"])}?auto=format&fit=crop&w=900&q=80`,
  };
});

const users = [
  {
    id: "user-merchant",
    name: "Commerçant Démo",
    email: "merchant@foodloop.tn",
    role: "merchant",
    phone: "+216 20 000 001",
  },
  {
    id: "user-citizen",
    name: "Citoyen Démo",
    email: "citizen@foodloop.tn",
    role: "citizen",
    phone: "+216 20 000 002",
  },
  {
    id: "user-association",
    name: "Association Démo",
    email: "association@foodloop.tn",
    role: "association",
    phone: "+216 20 000 003",
  },
  {
    id: "user-admin",
    name: "Administrateur Démo",
    email: "admin@foodloop.tn",
    role: "admin",
    phone: "+216 20 000 004",
  },
  ...Array.from({ length: 79 }, (_, i) => ({
    id: `citizen-${i + 1}`,
    name: `${pick(["Amira", "Yassine", "Sarra", "Mohamed", "Inès", "Nour", "Malek", "Mariem"])} ${pick(["Ben Salem", "Trabelsi", "Gharbi", "Mansour", "Jebali", "Khelifi"])}`,
    email: `citoyen${i + 1}@demo.foodloop.tn`,
    role: "citizen",
    phone: `+216 ${int(20, 29)}${int(100000, 999999)}`,
  })),
  ...Array.from({ length: 10 }, (_, i) => ({
    id: `association-${i + 1}`,
    name: `Association ${pick(["Main dans la Main", "Espoir", "Solidarité", "El Amal", "Entraide"])} ${i + 1}`,
    email: `association${i + 1}@demo.foodloop.tn`,
    role: "association",
    phone: `+216 ${int(20, 29)}${int(100000, 999999)}`,
  })),
];
const demoSalt = crypto.randomBytes(16).toString("hex");
const demoHash = await new Promise((resolve, reject) =>
  crypto.scrypt("FoodLoop2026!", demoSalt, 64, { N: 16384 }, (error, key) =>
    error ? reject(error) : resolve(key),
  ),
);
for (const user of users.slice(0, 4))
  user.passwordHash = `scrypt$${demoSalt}$${demoHash.toString("hex")}`;

const listings = [];
for (let i = 0; i < 400; i++) {
  const restaurant = restaurants[i % restaurants.length];
  const category =
    categoryData.find((c) => c.key === restaurant.category) ??
    pick(categoryData);
  const product = pick(category.names);
  const original = money(
    category.base[0] + random() * (category.base[1] - category.base[0]),
  );
  const discount = int(25, 60);
  const reduced = money(original * (1 - discount / 100));
  const quantity = int(4, 28);
  const expiryOffset = i % 13 === 12 ? -int(1, 2) : int(0, 5);
  const pickupStart = pick(["15:00", "16:00", "17:00", "17:30", "18:00"]);
  const pickupEnd = pick(["18:00", "19:00", "19:30", "20:00", "21:00"]);
  const imageId = pick(category.images);
  listings.push({
    id: `l-${String(i + 1).padStart(4, "0")}`,
    merchantId: "user-merchant", // shared demo merchant account can manage all seeded shops
    restaurantId: restaurant.id,
    merchantName: restaurant.name,
    title: product,
    description: `${pick(descriptions)} ${restaurant.name} · ${restaurant.city}.`,
    category: category.key,
    initialQuantity: quantity,
    availableQuantity: quantity,
    priceOriginal: original,
    priceReduced: reduced,
    expiryDate: isoDay(expiryOffset),
    pickupStartTime: pickupStart,
    pickupEndTime: pickupEnd,
    location: `${pick(locations.find((x) => x.city === restaurant.city).areas)}, ${restaurant.city}`,
    imageUrl: `https://images.unsplash.com/${imageId}?auto=format&fit=crop&w=900&q=80`,
    status: expiryOffset < 0 ? "expired" : "available",
    createdAt: isoDay(-Math.max(0, int(0, 3)), int(7, 14), 0),
  });
}

const reservations = [];
const statuses = ["pending", "confirmed", "completed", "rejected", "cancelled"];
const reservableListings = listings.filter((item) => item.status !== "expired");
for (let i = 0; i < 150; i++) {
  const listing = reservableListings[i];
  const status = statuses[i % statuses.length];
  const quantity = int(1, Math.min(3, listing.initialQuantity));
  // Only active/fulfilled reservations consume stock; rejected/cancelled ones release it.
  if (status !== "rejected" && status !== "cancelled") {
    listing.availableQuantity = Math.max(
      0,
      listing.availableQuantity - quantity,
    );
  }
  const isAssociation = i % 7 === 0;
  reservations.push({
    id: `res-${String(i + 1).padStart(4, "0")}`,
    listingId: listing.id,
    listingTitle: listing.title,
    merchantId: listing.merchantId,
    citizenId: isAssociation ? "user-association" : "user-citizen",
    citizenName: isAssociation ? "Association Démo" : "Citoyen Démo",
    quantity,
    status,
    requestedAt: isoDay(-int(0, 5), int(9, 19), int(0, 59)),
  });
}
for (const listing of listings) {
  if (listing.status !== "expired")
    listing.status = listing.availableQuantity === 0 ? "reserved" : "available";
}

const reviews = reservations
  .filter((r) => r.status === "completed")
  .map((r, i) => ({
    id: `review-${String(i + 1).padStart(4, "0")}`,
    reservationId: r.id,
    merchantId: r.merchantId,
    authorName: r.citizenName,
    rating: int(3, 5),
    comment: pick([
      "Très bonne expérience, panier généreux !",
      "Produits frais et récupération facile.",
      "Belle initiative contre le gaspillage.",
      "Excellent rapport qualité-prix.",
      "Accueil chaleureux, je recommande.",
    ]),
    createdAt: r.requestedAt,
  }));

const notifications = reservations
  .filter((r) => r.status === "pending")
  .map((r, i) => ({
    id: `notification-${String(i + 1).padStart(4, "0")}`,
    userId: r.merchantId,
    type: "reservation",
    message: `Nouvelle réservation : ${r.quantity} × ${r.listingTitle}`,
    read: i % 3 === 0,
    createdAt: r.requestedAt,
  }));

const db = {
  restaurants,
  listings,
  reservations,
  reviews,
  notifications,
  users,
};

// Fail early if a future edit breaks the generated demo dataset.
const restaurantIds = new Set(restaurants.map((item) => item.id));
const listingIds = new Set(listings.map((item) => item.id));
const reservationIds = new Set(reservations.map((item) => item.id));
if (restaurants.length !== 100 || listings.length !== 400)
  throw new Error("Unexpected restaurant/listing count.");
if (
  listings.some(
    (item) =>
      !restaurantIds.has(item.restaurantId) ||
      item.priceReduced >= item.priceOriginal ||
      item.initialQuantity < 1 ||
      item.availableQuantity < 0,
  )
)
  throw new Error("Invalid listing relationship or business rule.");
if (
  reservations.some(
    (item) => !listingIds.has(item.listingId) || item.quantity < 1,
  )
)
  throw new Error("Invalid reservation relationship.");
if (reviews.some((item) => !reservationIds.has(item.reservationId)))
  throw new Error("Invalid review relationship.");
if (
  notifications.some((item) => !users.some((user) => user.id === item.userId))
)
  throw new Error("Invalid notification user.");

const output = path.resolve(process.cwd(), "db.json");
fs.writeFileSync(output, `${JSON.stringify(db, null, 2)}\n`, "utf8");
console.log("FoodLoop demo database generated successfully.");
for (const [collection, records] of Object.entries(db))
  console.log(`  ${collection}: ${records.length}`);
console.log(`Saved to ${output}`);
console.log("All restaurant names and user profiles are fictional demo data.");
