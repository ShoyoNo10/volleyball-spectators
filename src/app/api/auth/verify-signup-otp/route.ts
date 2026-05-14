// import { NextResponse } from "next/server";
// import { connectDB } from "@/src/lib/mongodb";
// import User from "@/src/models/User";
// import { Redis } from "@upstash/redis";

// const redis = Redis.fromEnv();

// export async function POST(req: Request) {
//   try {
//     const body = await req.json().catch(() => ({}));

//     const email = String(body.email || "")
//       .trim()
//       .toLowerCase();

//     const otp = String(body.otp || "").trim();

//     if (!email || !otp) {
//       return NextResponse.json(
//         { error: "OTP дутуу" },
//         { status: 400 }
//       );
//     }

//     // 🔥 string болгож авч байна
//     const savedOtpRaw = await redis.get(`otp:signup:${email}`);

//     const savedOtp = String(savedOtpRaw || "").trim();

//     console.log("USER OTP:", otp);
//     console.log("REDIS OTP:", savedOtp);

//     // 🔥 compare
//     if (savedOtp !== otp) {
//       return NextResponse.json(
//         { error: "OTP буруу эсвэл хугацаа дууссан" },
//         { status: 400 }
//       );
//     }

//     await connectDB();

//     const user = await User.findOne({ email });

//     if (!user) {
//       return NextResponse.json(
//         { error: "User олдсонгүй" },
//         { status: 404 }
//       );
//     }

//     user.emailVerified = true;

//     await user.save();

//     // 🔥 delete otp
//     await redis.del(`otp:signup:${email}`);

//     return NextResponse.json({ ok: true });

//   } catch (err) {
//     console.log("VERIFY OTP ERROR:", err);

//     return NextResponse.json(
//       { error: "server" },
//       { status: 500 }
//     );
//   }
// }




import { NextResponse } from "next/server";
import { connectDB } from "@/src/lib/mongodb";
import User from "@/src/models/User";
import { Redis } from "@upstash/redis";

const redis = Redis.fromEnv();

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));

    const email = String(body.email || "")
      .trim()
      .toLowerCase();

    const otp = String(body.otp || "").trim();

    if (!email || !otp) {
      return NextResponse.json(
        { error: "OTP дутуу" },
        { status: 400 }
      );
    }

    const savedOtpRaw = await redis.get(
      `otp:signup:${email}`
    );

    const savedOtp = String(savedOtpRaw || "").trim();

    if (savedOtp !== otp) {
      return NextResponse.json(
        { error: "OTP буруу эсвэл хугацаа дууссан" },
        { status: 400 }
      );
    }

    // 🔥 temp signup data
    const tempRaw = await redis.get(
      `signup:temp:${email}`
    );

    if (!tempRaw) {
      return NextResponse.json(
        { error: "Signup session дууссан байна" },
        { status: 400 }
      );
    }

    const temp =
      typeof tempRaw === "string"
        ? JSON.parse(tempRaw)
        : tempRaw;

    await connectDB();

    // 🔥 final check
    const exists = await User.findOne({
      email,
    });

    if (exists) {
      return NextResponse.json(
        { error: "Бүртгэлтэй байна" },
        { status: 400 }
      );
    }

    // 🔥 CREATE USER HERE
    await User.create({
      email,
      username: email,
      password: temp.password,
      emailVerified: true,
      activeDeviceId: temp.deviceId || "",
    });

    // cleanup
    await redis.del(`otp:signup:${email}`);
    await redis.del(`signup:temp:${email}`);

    return NextResponse.json({
      ok: true,
    });

  } catch (err) {
    console.log("VERIFY OTP ERROR:", err);

    return NextResponse.json(
      { error: "server" },
      { status: 500 }
    );
  }
}