// import { NextResponse } from "next/server";
// import { connectDB } from "@/src/lib/mongodb";
// import User from "@/src/models/User";
// import bcrypt from "bcryptjs";
// import { Redis } from "@upstash/redis";
// import { sendOtpEmail } from "@/src/lib/mail";

// const redis = Redis.fromEnv();

// type SignupBody = {
//   username?: unknown;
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

//     const username = pickString(raw.username).trim();

//     const email = pickString(raw.email)
//       .trim()
//       .toLowerCase();

//     const password = pickString(raw.password);

//     const deviceId = pickString(raw.deviceId).trim();

//     // 🔥 REQUIRED
//     if (!username || !email || !password) {
//       return NextResponse.json(
//         { error: "Мэдээлэл дутуу" },
//         { status: 400 }
//       );
//     }

//     // 🔥 USERNAME LENGTH
//     if (username.length < 3) {
//       return NextResponse.json(
//         { error: "Username хамгийн багадаа 3 тэмдэгт" },
//         { status: 400 }
//       );
//     }

//     // 🔥 USERNAME VALIDATION
//     if (!/^[a-zA-Z0-9_]+$/.test(username)) {
//       return NextResponse.json(
//         {
//           error:
//             "Username зөвхөн үсэг, тоо, underscore ашиглана",
//         },
//         { status: 400 }
//       );
//     }

//     // 🔥 EMAIL VALIDATION
//     if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
//       return NextResponse.json(
//         { error: "Gmail хаяг буруу байна" },
//         { status: 400 }
//       );
//     }

//     // 🔥 ONLY GMAIL
//     if (!email.endsWith("@gmail.com")) {
//       return NextResponse.json(
//         { error: "Зөвхөн Gmail хаяг ашиглана уу" },
//         { status: 400 }
//       );
//     }

//     // 🔥 PASSWORD
//     if (password.length < 8) {
//       return NextResponse.json(
//         { error: "Password 8+ тэмдэгт" },
//         { status: 400 }
//       );
//     }

//     await connectDB();

//     // 🔥 USERNAME EXISTS
//     const usernameExists = await User.findOne({
//       username,
//     });

//     if (usernameExists) {
//       return NextResponse.json(
//         { error: "Username давхцаж байна" },
//         { status: 400 }
//       );
//     }

//     // 🔥 EMAIL EXISTS
//     const emailExists = await User.findOne({
//       email,
//       emailVerified: true,
//     });

//     if (emailExists) {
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

//     // 🔥 HASH
//     const hash = await bcrypt.hash(password, 10);

//     // 🔥 TEMP SAVE
//     await redis.set(
//       `signup:temp:${email}`,
//       JSON.stringify({
//         username,
//         email,
//         password: hash,
//         deviceId,
//       }),
//       {
//         ex: 60 * 10,
//       }
//     );

//     // 🔥 OTP SAVE
//     await redis.set(
//       `otp:signup:${email}`,
//       otp,
//       {
//         ex: 60 * 10,
//       }
//     );

//     // 🔥 SEND MAIL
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

type SignupBody = {
  username?: unknown;
  password?: unknown;
  deviceId?: unknown;
};

function pickString(x: unknown) {
  return typeof x === "string" ? x : "";
}

export async function POST(req: Request) {
  try {
    const raw = (await req.json().catch(() => ({}))) as SignupBody;

    const username = pickString(raw.username).trim();
    const password = pickString(raw.password);
    const deviceId = pickString(raw.deviceId).trim();

    if (!username || !password) {
      return NextResponse.json(
        { error: "Нэвтрэх нэр болон нууц үг оруулна уу" },
        { status: 400 },
      );
    }

    if (username.length < 3) {
      return NextResponse.json(
        { error: "Нэвтрэх нэр хамгийн багадаа 3 тэмдэгт" },
        { status: 400 },
      );
    }

    if (/\s/.test(username)) {
      return NextResponse.json(
        { error: "Нэвтрэх нэр дотор зай ашиглаж болохгүй" },
        { status: 400 },
      );
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      return NextResponse.json(
        { error: "Нэвтрэх нэр зөвхөн үсэг, тоо, доогуур зураас ашиглана" },
        { status: 400 },
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Нууц үг 8+ тэмдэгт" },
        { status: 400 },
      );
    }

    await connectDB();
 
    const exists = await User.findOne({ username });

    if (exists) {
      return NextResponse.json(
        { error: "Нэвтрэх нэр давхцаж байна" },
        { status: 400 },
      );
    }

    const hash = await bcrypt.hash(password, 10);

    // await User.create({
    //   username,
    //   password: hash,

    //   email: "",
    //   emailVerified: false,

    //   activeDeviceId: deviceId || "",

    //   pro: false,
    //   proExpires: null,
    // });

    await User.create({
      username,
      password: hash,

      emailVerified: false,

      activeDeviceId: deviceId || "",

      pro: false,
      proExpires: null,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.log("SIGNUP ERROR:", err);

    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
