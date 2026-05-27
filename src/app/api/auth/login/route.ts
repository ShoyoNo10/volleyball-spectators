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

//     const loginValue = String(username || "").trim().toLowerCase();

//     const user = await User.findOne({
//       $or: [{ username: loginValue }, { email: loginValue }],
//     });

//     if (!user) {
//       return NextResponse.json({ error: "User байхгүй" }, { status: 400 });
//     }

//     if (user.email && user.emailVerified === false) {
//       return NextResponse.json(
//         { error: "Gmail OTP баталгаажуулаагүй байна" },
//         { status: 403 }
//       );
//     }

//     const ok = await bcrypt.compare(password, user.password);
//     if (!ok) {
//       return NextResponse.json({ error: "Password буруу" }, { status: 400 });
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
//     });

//     return res;
//   } catch (err) {
//     console.log("LOGIN ERROR:", err);
//     return NextResponse.json({ error: "server" }, { status: 500 });
//   }
// }




import { NextResponse } from "next/server";
import { connectDB } from "@/src/lib/mongodb";
import User from "@/src/models/User";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET as string;

export async function POST(req: Request) {
  try {
    await connectDB();

    const { username, password, deviceId } = await req.json();

    const loginRaw = String(username || "").trim();
    const loginLower = loginRaw.toLowerCase();

    const user = await User.findOne({
      $or: [
        { username: loginRaw },
        { username: loginLower },
        { email: loginLower },
      ],
    });

    if (!user) {
      return NextResponse.json({ error: "Нэвтрэх нэр буруу байна" }, { status: 400 });
    }

    if (user.email && user.emailVerified === false) {
      return NextResponse.json(
        { error: "Gmail OTP баталгаажуулаагүй байна" },
        { status: 403 }
      );
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return NextResponse.json({ error: "Нууц үг буруу" }, { status: 400 });
    }

    const today = new Date().toISOString().slice(0, 10);

    if (user.switchDate !== today) {
      user.switchDate = today;
      user.switchCount = 0;
    }

    if (user.activeDeviceId && user.activeDeviceId !== deviceId) {
      if (user.switchCount >= 300) {
        return NextResponse.json(
          { error: "Өдөрт 3 төхөөрөмж л ашиглаж болно" },
          { status: 400 }
        );
      }

      user.activeDeviceId = deviceId;
      user.switchCount += 1;
    } else {
      user.activeDeviceId = deviceId;
    }

    await user.save();

    const token = jwt.sign({ userId: user._id.toString() }, SECRET, {
      expiresIn: "30d",
    });

    const res = NextResponse.json({ ok: true });

    res.cookies.set("token", token, {
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });

    return res;
  } catch (err) {
    console.log("LOGIN ERROR:", err);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}