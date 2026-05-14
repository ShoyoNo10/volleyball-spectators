// import { NextResponse } from "next/server";
// import { connectDB } from "@/src/lib/mongodb";
// import User from "@/src/models/User";
// import bcrypt from "bcryptjs";
// import { Redis } from "@upstash/redis";

// const redis = Redis.fromEnv();

// export async function POST(req: Request) {
//   const { email, otp, password } = await req.json().catch(() => ({}));

//   const cleanEmail = String(email || "").trim().toLowerCase();
//   const cleanOtp = String(otp || "").trim();
//   const newPassword = String(password || "");

//   if (!cleanEmail || !cleanOtp || !newPassword) {
//     return NextResponse.json({ error: "Мэдээлэл дутуу" }, { status: 400 });
//   }

//   if (newPassword.length < 8) {
//     return NextResponse.json({ error: "Password 8+ тэмдэгт" }, { status: 400 });
//   }

//   const savedOtp = await redis.get<string>(`otp:reset:${cleanEmail}`);

//   if (!savedOtp || savedOtp !== cleanOtp) {
//     return NextResponse.json({ error: "OTP буруу эсвэл хугацаа дууссан" }, { status: 400 });
//   }

//   await connectDB();

//   const user = await User.findOne({ email: cleanEmail });
//   if (!user) {
//     return NextResponse.json({ error: "User олдсонгүй" }, { status: 404 });
//   }

//   user.password = await bcrypt.hash(newPassword, 10);
//   await user.save();

//   await redis.del(`otp:reset:${cleanEmail}`);

//   return NextResponse.json({ ok: true });
// }



import { NextResponse } from "next/server";
import { connectDB } from "@/src/lib/mongodb";
import User from "@/src/models/User";
import bcrypt from "bcryptjs";
import { Redis } from "@upstash/redis";

const redis = Redis.fromEnv();

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));

    const email = String(body.email || "")
      .trim()
      .toLowerCase();

    const otp = String(body.otp || "").trim();
    const password = String(body.password || "");

    if (!email || !otp || !password) {
      return NextResponse.json(
        { error: "Мэдээлэл дутуу" },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password 8+ тэмдэгт" },
        { status: 400 }
      );
    }

    const savedOtpRaw = await redis.get(`otp:reset:${email}`);
    const savedOtp = String(savedOtpRaw || "").trim();

    console.log("RESET USER OTP:", otp);
    console.log("RESET REDIS OTP:", savedOtp);

    if (savedOtp !== otp) {
      return NextResponse.json(
        { error: "OTP буруу эсвэл хугацаа дууссан" },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json(
        { error: "User олдсонгүй" },
        { status: 404 }
      );
    }

    user.password = await bcrypt.hash(password, 10);
    await user.save();

    await redis.del(`otp:reset:${email}`);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.log("RESET PASSWORD ERROR:", err);

    return NextResponse.json(
      { error: "server" },
      { status: 500 }
    );
  }
}