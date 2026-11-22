import "server-only";
import { createHash, randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import type { NextRequest } from "next/server";
import User from "@/src/models/User";

export function newGuestAccess() {
  const token = randomBytes(32).toString("hex");
  return { token, hash: hashGuestToken(token) };
}

export function hashGuestToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function shopCustomerId(
  req: NextRequest,
): Promise<mongoose.Types.ObjectId | null> {
  const bearer = req.headers.get("authorization");
  const token = bearer?.startsWith("Bearer ")
    ? bearer.slice(7)
    : req.cookies.get("token")?.value;
  if (!token || !process.env.JWT_SECRET) return null;
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET) as {
      userId?: string;
    };
    if (!payload.userId || !mongoose.isValidObjectId(payload.userId))
      return null;
    const user = await User.findById(payload.userId)
      .select("_id activeDeviceId")
      .lean();
    if (!user) return null;
    const deviceId = req.headers.get("x-device-id");
    if (deviceId && user.activeDeviceId && deviceId !== user.activeDeviceId)
      return null;
    return user._id as mongoose.Types.ObjectId;
  } catch {
    return null;
  }
}
