
import "server-only";

import {
  createHmac,
  timingSafeEqual,
} from "node:crypto";
import { cookies } from "next/headers";

export const SHOP_ADMIN_COOKIE = "shop_admin_session";

const SESSION_SECONDS = 60 * 60 * 12;

function secret() {
  const value = process.env.SHOP_ADMIN_SECRET;
  if (!value || value.length < 32) {
    throw new Error("SHOP_ADMIN_SECRET is missing or too short");
  }
  return value;
}

function signature(payload: string) {
  return createHmac("sha256", secret())
    .update(payload)
    .digest("hex");
}

function equal(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);

  return left.length === right.length &&
    timingSafeEqual(left, right);
}

export function checkShopCredentials(
  username: string,
  password: string
) {
  const expectedUser = process.env.SHOP_ADMIN_USERNAME;
  const expectedPass = process.env.SHOP_ADMIN_PASSWORD;

  if (!expectedUser || !expectedPass) return false;

  return (
    equal(username, expectedUser) &&
    equal(password, expectedPass)
  );
}

export function createShopSession() {
  const payload = String(
    Math.floor(Date.now() / 1000) + SESSION_SECONDS
  );

  return `${payload}.${signature(payload)}`;
}

export async function isShopAdmin() {
  const store = await cookies();
  const token = store.get(SHOP_ADMIN_COOKIE)?.value;

  if (!token) return false;

  const [payload, mac, extra] = token.split(".");
  if (!payload || !mac || extra) return false;

  const expires = Number(payload);

  if (
    !Number.isSafeInteger(expires) ||
    expires <= Math.floor(Date.now() / 1000)
  ) {
    return false;
  }

  return equal(signature(payload), mac);
}
