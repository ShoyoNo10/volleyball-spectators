import { NextResponse } from "next/server";
import { Redis } from "@upstash/redis";
import { sendOtpEmail } from "@/src/lib/mail";

const redis = Redis.fromEnv();

export async function POST(req: Request) {
  const body = await req.json();

  const gmail = String(
    body.gmail || ""
  )
    .trim()
    .toLowerCase();

  if (!gmail.endsWith("@gmail.com")) {
    return NextResponse.json(
      { error: "Gmail буруу" },
      { status: 400 }
    );
  }

  const otp = Math.floor(
    100000 + Math.random() * 900000
  ).toString();

  await redis.set(
    `linkotp:${gmail}`,
    otp,
    {
      ex: 60 * 10,
    }
  );

  await sendOtpEmail(gmail, otp);

  return NextResponse.json({
    ok: true,
  });
}