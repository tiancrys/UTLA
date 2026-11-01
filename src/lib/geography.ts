// Small offline preview catalog. Every level offers free entry for unlisted places.
export const GEOGRAPHY: Record<
  string,
  Record<string, Record<string, string[]>>
> = {
  "Estados Unidos": {
    California: { "Los Angeles": ["90001", "90012"], "San Diego": ["92101"] },
    Texas: { Houston: ["77002"], Dallas: ["75201"] },
    Florida: { Miami: ["33101"], Orlando: ["32801"] },
    "Nueva York": { "Nueva York": ["10001"] },
  },
  México: {
    "Ciudad de México": { "Ciudad de México": ["06000"] },
    Jalisco: { Guadalajara: ["44100"] },
    "Nuevo León": { Monterrey: ["64000"] },
  },
  Chile: {
    "Región Metropolitana": { Santiago: ["8320000"] },
    Valparaíso: { Valparaíso: ["2340000"], "Viña del Mar": ["2520000"] },
    Biobío: { Concepción: ["4030000"] },
  },
  Colombia: {
    "Bogotá D.C.": { Bogotá: ["110111"] },
    Antioquia: { Medellín: ["050001"] },
    "Valle del Cauca": { Cali: ["760001"] },
  },
  Guatemala: { Guatemala: { "Ciudad de Guatemala": ["01001"] } },
  Perú: { Lima: { Lima: ["15001"] } },
  "El Salvador": { "San Salvador": { "San Salvador": ["1101"] } },
  "República Dominicana": {
    "Distrito Nacional": { "Santo Domingo": ["10101"] },
  },
};
