const allowedOrigins = [
  "http://localhost:5173",
  "https://localhost",
  "http://localhost",
  "capacitor://localhost",
];

export function getCorsHeaders(origin: string | null) {
  const allowOrigin =
    origin && allowedOrigins.includes(origin)
      ? origin
      : "";

  return {
    ...(allowOrigin
      ? { "Access-Control-Allow-Origin": allowOrigin }
      : {}),

    "Access-Control-Allow-Methods":
      "GET, POST, PATCH, DELETE, OPTIONS",

    "Access-Control-Allow-Headers":
      "Content-Type, Authorization, x-device-id, x-client",

    "Access-Control-Allow-Credentials": "true",

    Vary: "Origin",
  };
}