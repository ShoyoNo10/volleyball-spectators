// import "server-only";

// import { NextRequest } from "next/server";
// import mongoose from "mongoose";
// import { createHash } from "node:crypto";
// import { hashGuestToken, shopCustomerId } from "@/src/lib/shop/customerAuth";

// export async function balanceAuth(
//   req: NextRequest,
//   body: {
//     token?: unknown;
//     orderId?: unknown;
//     guestToken?: unknown;
//   },
// ) {
//   const { token, orderId, guestToken } = body;

//   if (typeof token === "string" && /^[a-f0-9]{64}$/.test(token)) {
//     return {
//       balancePaymentTokenHash: createHash("sha256").update(token).digest("hex"),
//     };
//   }

//   if (typeof orderId !== "string" || !mongoose.isValidObjectId(orderId)) {
//     return null;
//   }

//   const userId = await shopCustomerId(req);

//   const conditions: Record<string, unknown>[] = [];

//   if (userId) {
//     conditions.push({ userId });
//   }

//   if (typeof guestToken === "string" && /^[a-f0-9]{64}$/.test(guestToken)) {
//     conditions.push({
//       guestAccessTokenHash: hashGuestToken(guestToken),
//     });
//   }

//   if (!conditions.length) return null;

//   return {
//     _id: orderId,
//     $or: conditions,
//   };
// }

import "server-only";
import { NextRequest } from "next/server";
import { createHash } from "node:crypto";
import { hashGuestToken, shopCustomerId } from "@/src/lib/shop/customerAuth";

export async function balanceAuth(
  req: NextRequest,
  body: { token?: unknown; orderId?: unknown; guestToken?: unknown },
) {
  const { token, orderId, guestToken } = body;
  if (typeof token === "string" && /^[a-f0-9]{64}$/.test(token)) {
    return {
      balancePaymentTokenHash: createHash("sha256").update(token).digest("hex"),
    };
  }
  if (typeof orderId !== "string" || !/^[a-f0-9]{24}$/i.test(orderId))
    return null;
  const userId = await shopCustomerId(req);
  const conditions: Record<string, unknown>[] = [];
  if (userId) conditions.push({ userId });
  if (typeof guestToken === "string" && /^[a-f0-9]{64}$/.test(guestToken)) {
    conditions.push({ guestAccessTokenHash: hashGuestToken(guestToken) });
  }
  return conditions.length ? { _id: orderId, $or: conditions } : null;
}
