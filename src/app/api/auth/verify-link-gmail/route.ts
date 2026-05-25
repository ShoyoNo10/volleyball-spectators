// import { NextResponse } from "next/server";
// import { Redis } from "@upstash/redis";
// import jwt from "jsonwebtoken";
// import { cookies } from "next/headers";
// import { connectDB } from "@/src/lib/mongodb";
// import User from "@/src/models/User";

// const redis = Redis.fromEnv();

// const SECRET =
//   process.env.JWT_SECRET as string;

// export async function POST(req: Request) {
//   const body = await req.json();

//   const gmail = String(
//     body.gmail || ""
//   )
//     .trim()
//     .toLowerCase();

//   const otp = String(
//     body.otp || ""
//   ).trim();

//   const saved = await redis.get(
//     `linkotp:${gmail}`
//   );

//   if (String(saved || "") !== otp) {
//     return NextResponse.json(
//       { error: "OTP буруу" },
//       { status: 400 }
//     );
//   }

//   const token = (
//     await cookies()
//   ).get("token")?.value;

//   if (!token) {
//     return NextResponse.json(
//       { error: "Unauthorized" },
//       { status: 401 }
//     );
//   }

//   const decoded = jwt.verify(
//     token,
//     SECRET
//   ) as {
//     userId: string;
//   };

//   await connectDB();

//   await User.findByIdAndUpdate(
//     decoded.userId,
//     {
//       email: gmail,
//       emailVerified: true,
//     }
//   );

//   await redis.del(
//     `linkotp:${gmail}`
//   );

//   return NextResponse.json({
//     ok: true,
//   });
// }





import { NextResponse } from "next/server";
import { Redis } from "@upstash/redis";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { connectDB } from "@/src/lib/mongodb";
import User from "@/src/models/User";

const redis = Redis.fromEnv();

const SECRET =
  process.env.JWT_SECRET as string;

export async function POST(req: Request) {
  const body = await req.json();

  const gmail = String(
    body.gmail || ""
  )
    .trim()
    .toLowerCase();

  const otp = String(
    body.otp || ""
  ).trim();

  const saved = await redis.get(
    `linkotp:${gmail}`
  );

  if (String(saved || "") !== otp) {
    return NextResponse.json(
      { error: "OTP буруу" },
      { status: 400 }
    );
  }

  const token = (
    await cookies()
  ).get("token")?.value;

  if (!token) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const decoded = jwt.verify(
    token,
    SECRET
  ) as {
    userId: string;
  };

await connectDB();

const existingUser = await User.findOne({
  email: gmail,
  _id: { $ne: decoded.userId },
});

if (existingUser) {
  return NextResponse.json(
    { error: "Энэ Gmail өөр бүртгэл дээр холбогдсон байна" },
    { status: 400 }
  );
}

await User.findByIdAndUpdate(decoded.userId, {
  email: gmail,
  emailVerified: true,
});

  await redis.del(
    `linkotp:${gmail}`
  );

  return NextResponse.json({
    ok: true,
  });
}