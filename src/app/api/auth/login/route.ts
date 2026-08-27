


// import { NextResponse } from "next/server";
// import { connectDB } from "@/src/lib/mongodb";
// import User from "@/src/models/User";
// import bcrypt from "bcryptjs";
// import jwt from "jsonwebtoken";

// const SECRET = process.env.JWT_SECRET as string;

// export async function POST(req: Request) {
//   try {
//     await connectDB();

//     const { username, password, deviceId } = await req.json();

//     const loginRaw = String(username || "").trim();
//     const loginLower = loginRaw.toLowerCase();

//     const user = await User.findOne({
//       $or: [
//         { username: loginRaw },
//         { username: loginLower },
//         { email: loginLower },
//       ],
//     });

//     if (!user) {
//       return NextResponse.json({ error: "Нэвтрэх нэр буруу байна" }, { status: 400 });
//     }

//     if (user.email && user.emailVerified === false) {
//       return NextResponse.json(
//         { error: "Gmail OTP баталгаажуулаагүй байна" },
//         { status: 403 }
//       );
//     }

//     const ok = await bcrypt.compare(password, user.password);
//     if (!ok) {
//       return NextResponse.json({ error: "Нууц үг буруу" }, { status: 400 });
//     }

//     const today = new Date().toISOString().slice(0, 10);

//     if (user.switchDate !== today) {
//       user.switchDate = today;
//       user.switchCount = 0;
//     }

//     if (user.activeDeviceId && user.activeDeviceId !== deviceId) {
//       if (user.switchCount >= 300) {
//         return NextResponse.json(
//           { error: "Өдөрт 3 төхөөрөмж л ашиглаж болно" },
//           { status: 400 }
//         );
//       }

//       user.activeDeviceId = deviceId;
//       user.switchCount += 1;
//     } else {
//       user.activeDeviceId = deviceId;
//     }

//     await user.save();

//     const token = jwt.sign({ userId: user._id.toString() }, SECRET, {
//       expiresIn: "30d",
//     });

//     const res = NextResponse.json({ ok: true });

//     res.cookies.set("token", token, {
//       httpOnly: true,
//       path: "/",
//       maxAge: 60 * 60 * 24 * 30,
//       sameSite: "lax",
//       secure: process.env.NODE_ENV === "production",
//     });

//     return res;
//   } catch (err) {
//     console.log("LOGIN ERROR:", err);
//     return NextResponse.json({ error: "server" }, { status: 500 });
//   }
// }




import { NextResponse } from "next/server";

import { connectDB } from "@/src/lib/mongodb";
import { getCorsHeaders } from "@/src/lib/cors";

import User from "@/src/models/User";

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET as string;

export async function OPTIONS(req: Request) {
  const origin = req.headers.get("origin");

  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(origin),
  });
}

export async function POST(req: Request) {
  const origin = req.headers.get("origin");

  const cors = getCorsHeaders(origin);

  try {
    await connectDB();

    const { username, password, deviceId } =
      await req.json();

    const loginRaw = String(
      username || "",
    ).trim();

    const loginLower =
      loginRaw.toLowerCase();

    const user = await User.findOne({
      $or: [
        { username: loginRaw },
        { username: loginLower },
        { email: loginLower },
      ],
    });

    if (!user) {
      return NextResponse.json(
        {
          error:
            "Нэвтрэх нэр буруу байна",
        },
        {
          status: 400,
          headers: cors,
        },
      );
    }

    if (
      user.email &&
      user.emailVerified === false
    ) {
      return NextResponse.json(
        {
          error:
            "Gmail OTP баталгаажуулаагүй байна",
        },
        {
          status: 403,
          headers: cors,
        },
      );
    }

    const ok = await bcrypt.compare(
      password,
      user.password,
    );

    if (!ok) {
      return NextResponse.json(
        {
          error: "Нууц үг буруу",
        },
        {
          status: 400,
          headers: cors,
        },
      );
    }

    const today = new Date()
      .toISOString()
      .slice(0, 10);

    if (user.switchDate !== today) {
      user.switchDate = today;
      user.switchCount = 0;
    }

    if (
      user.activeDeviceId &&
      user.activeDeviceId !== deviceId
    ) {
      if (user.switchCount >= 300) {
        return NextResponse.json(
          {
            error:
              "Өдөрт 3 төхөөрөмж л ашиглаж болно",
          },
          {
            status: 400,
            headers: cors,
          },
        );
      }

      user.activeDeviceId =
        deviceId;

      user.switchCount += 1;
    } else {
      user.activeDeviceId =
        deviceId;
    }

    await user.save();

    /*
     * Web болон app нэг JWT ашиглана.
     *
     * Одоогоор 30d хэвээр үлдээж байна.
     * Дараа нь app login удаан хадгалахыг
     * тусад нь 180d/365d болгож болно.
     */

    const token = jwt.sign(
      {
        userId:
          user._id.toString(),
      },
      SECRET,
      {
        expiresIn: "30d",
      },
    );

    const isMobile =
      req.headers.get("x-client") ===
      "mobile";

    /*
     * APP:
     * token JSON-аар буцаана.
     *
     * WEB:
     * cookie ашигласаар байна.
     */

    const res =
      NextResponse.json(
        isMobile
          ? {
              ok: true,
              token,
            }
          : {
              ok: true,
            },
        {
          headers: cors,
        },
      );

    if (!isMobile) {
      res.cookies.set(
        "token",
        token,
        {
          httpOnly: true,
          path: "/",
          maxAge:
            60 *
            60 *
            24 *
            30,
          sameSite: "lax",
          secure:
            process.env
              .NODE_ENV ===
            "production",
        },
      );
    }

    return res;
  } catch (err) {
    console.log(
      "LOGIN ERROR:",
      err,
    );

    return NextResponse.json(
      {
        error: "server",
      },
      {
        status: 500,
        headers: cors,
      },
    );
  }
}