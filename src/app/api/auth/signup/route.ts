// import { NextResponse } from "next/server";
// import { connectDB } from "@/src/lib/mongodb";
// import User from "@/src/models/User";
// import bcrypt from "bcryptjs";
// import { Redis } from "@upstash/redis";
// import { sendOtpEmail } from "@/src/lib/mail";

// const redis = Redis.fromEnv();

// type SignupBody = {
//   email?: unknown;
//   password?: unknown;
//   deviceId?: unknown;
// };

// function pickString(x: unknown) {
//   return typeof x === "string" ? x : "";
// }

// export async function POST(req: Request) {
//   try {
//     const raw: SignupBody =
//       (await req.json().catch(() => ({}))) as SignupBody;

//     const email = pickString(raw.email)
//       .trim()
//       .toLowerCase();

//     const password = pickString(raw.password);

//     const deviceId = pickString(raw.deviceId).trim();

//     if (!email || !password) {
//       return NextResponse.json(
//         { error: "Мэдээлэл дутуу" },
//         { status: 400 }
//       );
//     }

//     if (password.length < 8) {
//       return NextResponse.json(
//         { error: "Password 8+ тэмдэгт" },
//         { status: 400 }
//       );
//     }

//     await connectDB();

//     // 🔥 зөвхөн VERIFIED user check
//     const exists = await User.findOne({
//       email,
//       emailVerified: true,
//     });

//     if (exists) {
//       return NextResponse.json(
//         { error: "Энэ Gmail бүртгэлтэй байна" },
//         { status: 400 }
//       );
//     }

//     // 🔥 OTP
//     const otp = Math.floor(
//       100000 + Math.random() * 900000
//     ).toString();

//     console.log("OTP SAVED:", otp);

//     // 🔥 temp signup data save
//     const hash = await bcrypt.hash(password, 10);

//     await redis.set(
//       `signup:temp:${email}`,
//       JSON.stringify({
//         email,
//         password: hash,
//         deviceId,
//       }),
//       {
//         ex: 60 * 10,
//       }
//     );

//     // 🔥 otp save
//     await redis.set(
//       `otp:signup:${email}`,
//       otp,
//       {
//         ex: 60 * 10,
//       }
//     );

//     await sendOtpEmail(email, otp);

//     return NextResponse.json({
//       ok: true,
//       needOtp: true,
//     });

//   } catch (err) {
//     console.log("SIGNUP ERROR:", err);

//     return NextResponse.json(
//       { error: "server" },
//       { status: 500 }
//     );
//   }
// }




import { NextResponse } from "next/server";
import { connectDB } from "@/src/lib/mongodb";
import User from "@/src/models/User";
import bcrypt from "bcryptjs";
import { Redis } from "@upstash/redis";
import { sendOtpEmail } from "@/src/lib/mail";

const redis = Redis.fromEnv();

type SignupBody = {
  email?: unknown;
  password?: unknown;
  deviceId?: unknown;
};

function pickString(x: unknown) {
  return typeof x === "string" ? x : "";
}

export async function POST(req: Request) {
  try {
    const raw: SignupBody =
      (await req.json().catch(() => ({}))) as SignupBody;

    const email = pickString(raw.email)
      .trim()
      .toLowerCase();

    const password = pickString(raw.password);

    const deviceId = pickString(raw.deviceId).trim();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Мэдээлэл дутуу" },
        { status: 400 }
      );
    }

    // 🔥 EMAIL VALIDATION
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Gmail хаяг буруу байна" },
        { status: 400 }
      );
    }

    // 🔥 ONLY GMAIL
    if (!email.endsWith("@gmail.com")) {
      return NextResponse.json(
        { error: "Зөвхөн Gmail хаяг ашиглана уу" },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password 8+ тэмдэгт" },
        { status: 400 }
      );
    }

    await connectDB();

    // 🔥 зөвхөн VERIFIED user check
    const exists = await User.findOne({
      email,
      emailVerified: true,
    });

    if (exists) {
      return NextResponse.json(
        { error: "Энэ Gmail бүртгэлтэй байна" },
        { status: 400 }
      );
    }

    // 🔥 OTP
    const otp = Math.floor(
      100000 + Math.random() * 900000
    ).toString();

    console.log("OTP SAVED:", otp);

    // 🔥 temp signup data save
    const hash = await bcrypt.hash(password, 10);

    await redis.set(
      `signup:temp:${email}`,
      JSON.stringify({
        email,
        password: hash,
        deviceId,
      }),
      {
        ex: 60 * 10,
      }
    );

    // 🔥 otp save
    await redis.set(
      `otp:signup:${email}`,
      otp,
      {
        ex: 60 * 10,
      }
    );

    await sendOtpEmail(email, otp);

    return NextResponse.json({
      ok: true,
      needOtp: true,
    });

  } catch (err) {
    console.log("SIGNUP ERROR:", err);

    return NextResponse.json(
      { error: "server" },
      { status: 500 }
    );
  }
}
