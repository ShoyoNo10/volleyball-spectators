// import { NextResponse } from "next/server";
// import { connectDB } from "@/src/lib/mongodb";
// import User from "@/src/models/User";
// import { Redis } from "@upstash/redis";
// import { sendOtpEmail } from "@/src/lib/mail";

// const redis = Redis.fromEnv();

// function makeOtp() {
//   return Math.floor(100000 + Math.random() * 900000).toString();
// }

// export async function POST(req: Request) {
//   const { email } = await req.json().catch(() => ({}));
//   const cleanEmail = String(email || "").trim().toLowerCase();

//   if (!cleanEmail) {
//     return NextResponse.json({ error: "Gmail оруулна уу" }, { status: 400 });
//   }

//   await connectDB();

//   const user = await User.findOne({ email: cleanEmail });
//   if (!user) {
//     return NextResponse.json({ error: "Gmail бүртгэлгүй байна" }, { status: 404 });
//   }

//   const otp = makeOtp();

//   await redis.set(`otp:reset:${cleanEmail}`, otp, { ex: 60 * 10 });
//   await sendOtpEmail(cleanEmail, otp);

//   return NextResponse.json({ ok: true });
// }



import { NextResponse } from "next/server";
import { connectDB } from "@/src/lib/mongodb";
import User from "@/src/models/User";
import { Redis } from "@upstash/redis";
import { sendOtpEmail } from "@/src/lib/mail";

const redis = Redis.fromEnv();

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));

    const email = String(body.email || "")
      .trim()
      .toLowerCase();

    if (!email) {
      return NextResponse.json(
        { error: "Gmail оруулна уу" },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json(
        { error: "Gmail бүртгэлгүй байна" },
        { status: 404 }
      );
    }

    const otp = Math.floor(
      100000 + Math.random() * 900000
    ).toString();

    await redis.set(`otp:reset:${email}`, otp, {
      ex: 60 * 10,
    });

    console.log("RESET OTP SAVED:", otp);

    await sendOtpEmail(email, otp);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.log("FORGOT PASSWORD ERROR:", err);

    return NextResponse.json(
      { error: "server" },
      { status: 500 }
    );
  }
}