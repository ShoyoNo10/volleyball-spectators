// import { NextResponse } from "next/server";
// import { connectDB } from "@/src/lib/mongodb";
// import User from "@/src/models/User";
// import { Redis } from "@upstash/redis";
// import { sendOtpEmail } from "@/src/lib/mail";

// const redis = Redis.fromEnv();

// export async function POST(req: Request) {
//   try {
//     const body = await req.json().catch(() => ({}));

//     const email = String(body.email || "")
//       .trim()
//       .toLowerCase();

//     if (!email) {
//       return NextResponse.json(
//         { error: "Gmail оруулна уу" },
//         { status: 400 }
//       );
//     }

//     await connectDB();

//     const user = await User.findOne({ email });

//     if (!user) {
//       return NextResponse.json(
//         { error: "Gmail бүртгэлгүй байна" },
//         { status: 404 }
//       );
//     }

//     const otp = Math.floor(
//       100000 + Math.random() * 900000
//     ).toString();

//     await redis.set(`otp:reset:${email}`, otp, {
//       ex: 60 * 10,
//     });

//     console.log("RESET OTP SAVED:", otp);

//     await sendOtpEmail(email, otp);

//     return NextResponse.json({ ok: true });
//   } catch (err) {
//     console.log("FORGOT PASSWORD ERROR:", err);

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
import { sendOtpEmail } from "@/src/lib/mail";
import { getCorsHeaders } from "@/src/lib/cors";

const redis = Redis.fromEnv();

/* =========================
   CORS PREFLIGHT
========================= */

export async function OPTIONS(req: Request) {
  const origin = req.headers.get("origin");

  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(origin),
  });
}

/* =========================
   FORGOT PASSWORD
========================= */

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    const body = await req
      .json()
      .catch(() => ({}));

    const email = String(
      body.email || "",
    )
      .trim()
      .toLowerCase();

    if (!email) {
      return NextResponse.json(
        {
          error: "Gmail оруулна уу",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    await connectDB();

    const user = await User.findOne({
      email,
    });

    if (!user) {
      return NextResponse.json(
        {
          error:
            "Gmail бүртгэлгүй байна",
        },
        {
          status: 404,
          headers: corsHeaders,
        },
      );
    }

    const otp = Math.floor(
      100000 +
        Math.random() * 900000,
    ).toString();

    await redis.set(
      `otp:reset:${email}`,
      otp,
      {
        ex: 60 * 10,
      },
    );

    console.log(
      "RESET OTP SAVED:",
      otp,
    );

    await sendOtpEmail(
      email,
      otp,
    );

    return NextResponse.json(
      {
        ok: true,
      },
      {
        headers: corsHeaders,
      },
    );
  } catch (err) {
    console.log(
      "FORGOT PASSWORD ERROR:",
      err,
    );

    return NextResponse.json(
      {
        error: "server",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}