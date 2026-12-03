const CITY_CENTERS = {
  tunis: [36.80278, 10.17972],
  sousse: [35.82556, 10.64111],
  sfax: [34.74056, 10.76028],
  monastir: [35.79, 10.82],
  nabeul: [36.45, 10.73333],
  mahdia: [35.52, 11.07],
  bizerte: [37.29, 9.87],
  gabes: [33.88333, 10.11667],
  kairouan: [35.68, 10.1],
  djerba: [33.8076, 10.8451],
};

function normalizeCity(city) {
  return city
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function demoCityCoordinates(city, id = "") {
  const [latitude, longitude] = CITY_CENTERS[normalizeCity(city)] ?? [
    34.5, 9.6,
  ];
  const hash = [...id].reduce(
    (value, character) => value + character.charCodeAt(0),
    0,
  );
  return {
    latitude: Number((latitude + ((hash % 9) - 4) * 0.0015).toFixed(6)),
    longitude: Number((longitude + (((hash * 7) % 9) - 4) * 0.0015).toFixed(6)),
    coordinateAccuracy: "city-estimate",
  };
}
